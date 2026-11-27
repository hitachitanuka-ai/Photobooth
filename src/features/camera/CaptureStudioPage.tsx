import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  FlipHorizontal2,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Timer,
  Upload,
  X,
  Zap,
  ZapOff,
} from 'lucide-react';
import { GUIDED_STEPS, type GuidedStepNumber } from '../../components/navigation/GuidedStepper';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import { DEFAULT_TEMPLATE_ID, getTemplateById } from '../../lib/templates/catalog';
import { validateImageFile } from '../../lib/validation/schemas';
import {
  assetUrlManager,
  saveAssetFromUrl,
  saveLocalAsset,
} from '../../services/indexeddb/db';
import { SAMPLE_STUDIO_PHOTOS } from '../../constants/assets';

type CountdownOption = 3 | 5 | 10;
const COUNTDOWN_OPTIONS: CountdownOption[] = [3, 5, 10];
const AUTO_ADVANCE_MS = 2400;

interface CaptureStudioPageProps {
  projectId?: string;
  initialSlotIndex?: number;
}

export function CaptureStudioPage({ projectId, initialSlotIndex }: CaptureStudioPageProps) {
  const { navigate, notify } = useAppStore();
  const { project, createProject, openProject, assignPhotoToSlot } = useProjectStore();

  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const [cameraState, setCameraState] = useState<'idle' | 'requesting' | 'ready' | 'error'>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [mirrorPreview, setMirrorPreview] = useState(true);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState<CountdownOption>(3);
  const [activeCountdown, setActiveCountdown] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [activeSlotIdx, setActiveSlotIdx] = useState(initialSlotIndex ?? 0);
  const [retakingSlotId, setRetakingSlotId] = useState<string | null>(null);
  const [recentlyFilledSlotId, setRecentlyFilledSlotId] = useState<string | null>(null);
  const [pendingReview, setPendingReview] = useState<{
    blob: Blob;
    previewUrl: string;
    motionFrames: Blob[];
    motionDurationMs: number;
    slotIndex: number;
    slotId: string;
  } | null>(null);
  const [isAutoTransitioning, setIsAutoTransitioning] = useState(false);
  const [slotThumbUrls, setSlotThumbUrls] = useState<Record<string, string>>({});
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const motionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraReqIdRef = useRef(0);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const motionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoChainTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startCountdownRef = useRef<(() => void) | null>(null);
  const acceptPendingRef = useRef<(() => void) | null>(null);
  const inFlightSlotsRef = useRef<Set<string>>(new Set());
  const motionFramesRef = useRef<Blob[]>([]);
  const motionBusyRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const initialSlotAppliedRef = useRef(false);

  // Ensure an active project exists
  useEffect(() => {
    let active = true;
    const ensure = async () => {
      if (projectId) {
        const loaded = await openProject(projectId);
        if (!loaded && active) {
          const created = await createProject(DEFAULT_TEMPLATE_ID, 'My Photobooth');
          navigate({ name: 'capture', projectId: created.id });
        }
      } else if (!project) {
        const created = await createProject(DEFAULT_TEMPLATE_ID, 'My Photobooth');
        if (active) navigate({ name: 'capture', projectId: created.id });
      }
    };
    void ensure();
    return () => {
      active = false;
    };
  }, [projectId]);

  const template = project
    ? getTemplateById(project.templateId)
    : getTemplateById(DEFAULT_TEMPLATE_ID);

  // Honor initialSlotIndex when navigating back from Review to retake a specific slot
  useEffect(() => {
    if (!project || initialSlotAppliedRef.current) return;
    initialSlotAppliedRef.current = true;
    if (
      typeof initialSlotIndex === 'number' &&
      initialSlotIndex >= 0 &&
      initialSlotIndex < template.slots.length
    ) {
      setActiveSlotIdx(initialSlotIndex);
      const targetSlot = template.slots[initialSlotIndex];
      const alreadyFilled = project.photos.some((p) => p.slotId === targetSlot.id);
      if (alreadyFilled) {
        setRetakingSlotId(targetSlot.id);
      }
    } else {
      const filledSet = new Set(project.photos.map((p) => p.slotId));
      const firstEmpty = template.slots.findIndex((s) => !filledSet.has(s.id));
      setActiveSlotIdx(firstEmpty >= 0 ? firstEmpty : 0);
    }
  }, [project, initialSlotIndex, template.slots]);

  // Resolve thumbnails for captured/uploaded photos (clears cleanly when photos are reset)
  useEffect(() => {
    if (!project) return;
    let alive = true;
    void Promise.all(
      project.photos.map(async (p) => {
        const url = await assetUrlManager.getUrl(p.assetId, true);
        return [p.slotId, url] as const;
      })
    ).then((pairs) => {
      if (!alive) return;
      const map: Record<string, string> = {};
      for (const [slotId, url] of pairs) {
        if (url) map[slotId] = url;
      }
      setSlotThumbUrls((prev) => {
        const merged: Record<string, string> = { ...map };
        for (const key of Object.keys(prev)) {
          if (!merged[key] && inFlightSlotsRef.current.has(key) && prev[key]?.startsWith('data:')) {
            merged[key] = prev[key];
          }
        }
        return merged;
      });
    });
    return () => {
      alive = false;
    };
  }, [project?.photos]);

  const attachStreamToVideo = useCallback((videoEl: HTMLVideoElement | null) => {
    const stream = streamRef.current;
    if (!videoEl || !stream) return;
    if (videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
    }
    if (videoEl.paused) {
      void videoEl.play().catch(() => {});
    }
  }, []);

  const setVideoNode = useCallback(
    (node: HTMLVideoElement | null) => {
      videoRef.current = node;
      if (node) {
        attachStreamToVideo(node);
      }
    },
    [attachStreamToVideo]
  );

  const clearAutoSequenceTimers = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (autoChainTimerRef.current) {
      clearTimeout(autoChainTimerRef.current);
      autoChainTimerRef.current = null;
    }
    setIsAutoTransitioning(false);
  }, []);

  const stopMotionRecording = useCallback(() => {
    if (motionTimerRef.current) {
      clearInterval(motionTimerRef.current);
      motionTimerRef.current = null;
    }
    motionBusyRef.current = false;
  }, []);

  const handleCancelCountdown = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    stopMotionRecording();
    clearAutoSequenceTimers();
    motionFramesRef.current = [];
    setActiveCountdown(null);
  }, [stopMotionRecording, clearAutoSequenceTimers]);

  const stopCamera = useCallback(() => {
    cameraReqIdRef.current += 1;
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    stopMotionRecording();
    clearAutoSequenceTimers();
    motionFramesRef.current = [];
    setActiveCountdown(null);
    setTorchEnabled(false);
    setTorchSupported(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stopMotionRecording, clearAutoSequenceTimers]);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      stopCamera();
      const reqId = cameraReqIdRef.current;

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraState('error');
        setCameraError(
          'Your browser does not support live camera access. Upload photos from your device instead.'
        );
        return;
      }

      setCameraState('requesting');
      setCameraError(null);
      try {
        // Native 16:9 HD (1280x720 @ 30fps) fills widescreen displays naturally with zero excessive cropping
        const videoConstraints: MediaTrackConstraints = deviceId
          ? {
              deviceId: { exact: deviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 30, max: 30 },
            }
          : {
              facingMode: 'user',
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 30, max: 30 },
            };

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        if (reqId !== cameraReqIdRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        attachStreamToVideo(videoRef.current);

        const activeTrack = stream.getVideoTracks()[0];
        const activeId = activeTrack?.getSettings().deviceId;
        if (activeId) setSelectedDeviceId(activeId);

        try {
          const caps = activeTrack?.getCapabilities?.() as MediaTrackCapabilities & {
            torch?: boolean;
          };
          setTorchSupported(Boolean(caps?.torch));
        } catch {
          setTorchSupported(false);
        }

        setCameraState('ready');

        void navigator.mediaDevices
          .enumerateDevices()
          .then((allDevices) => {
            if (reqId !== cameraReqIdRef.current) return;
            setDevices(allDevices.filter((d) => d.kind === 'videoinput'));
          })
          .catch(() => {});
      } catch (err) {
        if (reqId !== cameraReqIdRef.current) return;
        const msg =
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Camera permission was denied. Enable camera access in browser settings or upload photos instead.'
            : 'No camera detected or it is busy in another app. You can upload photos instead.';
        setCameraState('error');
        setCameraError(msg);
      }
    },
    [stopCamera, attachStreamToVideo]
  );

  useEffect(() => {
    if (mode === 'camera') {
      void startCamera(selectedDeviceId || undefined);
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [mode]);

  useEffect(() => {
    if (mode === 'camera' && cameraState === 'ready' && videoRef.current) {
      attachStreamToVideo(videoRef.current);
    }
  }, [mode, cameraState, pendingReview, project?.id, attachStreamToVideo]);

  const handleToggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchEnabled;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchEnabled(next);
    } catch {
      notify('Flash toggle is not available on this camera.', 'info');
    }
  };

  const handleSwitchCamera = () => {
    if (devices.length < 2) return;
    const idx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const nextDevice = devices[(idx + 1) % devices.length];
    if (nextDevice) {
      setSelectedDeviceId(nextDevice.deviceId);
      void startCamera(nextDevice.deviceId);
    }
  };

  const sampleMotionFrame = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const video = videoRef.current;
      if (!video || video.videoWidth === 0 || video.videoHeight === 0 || motionBusyRef.current) {
        resolve(null);
        return;
      }

      motionBusyRef.current = true;
      const maxWidth = 420;
      const scale = Math.min(1, maxWidth / video.videoWidth);
      const targetW = Math.max(160, Math.round(video.videoWidth * scale));
      const targetH = Math.max(120, Math.round(video.videoHeight * scale));

      let canvas = motionCanvasRef.current;
      if (!canvas) {
        canvas = document.createElement('canvas');
        motionCanvasRef.current = canvas;
      }
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        motionBusyRef.current = false;
        resolve(null);
        return;
      }

      ctx.save();
      if (mirrorPreview) {
        ctx.translate(targetW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, targetW, targetH);
      ctx.restore();

      canvas.toBlob(
        (blob) => {
          motionBusyRef.current = false;
          if (blob) {
            motionFramesRef.current.push(blob);
          }
          resolve(blob);
        },
        'image/jpeg',
        0.72
      );
    });
  }, [mirrorPreview]);

  const commitCapturedBlob = useCallback(
    (
      blob: Blob,
      optimisticThumbDataUrl: string,
      motionFrames: Blob[],
      motionDurationMs: number,
      capturedSlotIndex: number
    ) => {
      if (!project) return;
      const targetSlot = template.slots[capturedSlotIndex] ?? template.slots[0];

      clearAutoSequenceTimers();

      // 1. Close review overlay immediately so live video returns in 0 ms
      setPendingReview(null);
      setRetakingSlotId(null);

      // 2. Optimistic thumbnail + pulse
      inFlightSlotsRef.current.add(targetSlot.id);
      setSlotThumbUrls((prev) => ({ ...prev, [targetSlot.id]: optimisticThumbDataUrl }));
      setRecentlyFilledSlotId(targetSlot.id);
      setTimeout(() => {
        setRecentlyFilledSlotId((curr) => (curr === targetSlot.id ? null : curr));
      }, 650);

      // 3. Determine next empty slot strictly in order (1 -> 2 -> 3 -> ... -> N)
      const filledSet = new Set([
        ...project.photos.map((p) => p.slotId),
        ...Object.keys(slotThumbUrls),
      ]);
      filledSet.add(targetSlot.id);

      const nextEmptyAfter = template.slots.findIndex(
        (s, i) => i > capturedSlotIndex && !filledSet.has(s.id)
      );
      const nextEmptyIdx =
        nextEmptyAfter >= 0
          ? nextEmptyAfter
          : template.slots.findIndex((s) => !filledSet.has(s.id));

      if (nextEmptyIdx >= 0) {
        setActiveSlotIdx(nextEmptyIdx);
        // Automatically launch the next slot's countdown after a crisp 550ms live breather
        setIsAutoTransitioning(true);
        autoChainTimerRef.current = setTimeout(() => {
          autoChainTimerRef.current = null;
          setIsAutoTransitioning(false);
          startCountdownRef.current?.();
        }, 550);
      }

      // 4. Async IndexedDB persistence (still + recorded countdown motion clip) without blocking live feed
      const targetProjectId = project.id;
      void saveLocalAsset(targetProjectId, blob, undefined, {
        frames: motionFrames,
        durationMs: motionDurationMs,
      })
        .then((stored) => {
          assignPhotoToSlot(targetSlot.id, stored.id);
        })
        .catch(() => {
          notify('Failed to save captured photo. Please try again.', 'error');
        })
        .finally(() => {
          inFlightSlotsRef.current.delete(targetSlot.id);
        });
    },
    [project, template.slots, slotThumbUrls, assignPhotoToSlot, clearAutoSequenceTimers, notify]
  );

  const captureCurrentFrame = useCallback(
    (recordedDurationMs: number, slotIndexSnapshot: number, slotIdSnapshot: string) => {
      const video = videoRef.current;
      if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

      setFlashActive(true);
      setTimeout(() => setFlashActive(false), 150);

      let canvas = captureCanvasRef.current;
      if (!canvas) {
        canvas = document.createElement('canvas');
        captureCanvasRef.current = canvas;
      }
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      if (mirrorPreview) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      const instantPreviewDataUrl = canvas.toDataURL('image/jpeg', 0.88);

      // Capture one final compact motion frame matching the exact shutter pose
      const maxWidth = 420;
      const scale = Math.min(1, maxWidth / canvas.width);
      const smallW = Math.max(160, Math.round(canvas.width * scale));
      const smallH = Math.max(120, Math.round(canvas.height * scale));
      let mCanvas = motionCanvasRef.current;
      if (!mCanvas) {
        mCanvas = document.createElement('canvas');
        motionCanvasRef.current = mCanvas;
      }
      mCanvas.width = smallW;
      mCanvas.height = smallH;
      const mCtx = mCanvas.getContext('2d');
      if (mCtx) {
        mCtx.drawImage(canvas, 0, 0, smallW, smallH);
      }

      const finalMotionPromise = new Promise<Blob | null>((resolve) => {
        if (!mCanvas) {
          resolve(null);
          return;
        }
        mCanvas.toBlob((b) => resolve(b), 'image/jpeg', 0.72);
      });

      const stillPromise = new Promise<Blob | null>((resolve) => {
        canvas!.toBlob((b) => resolve(b), 'image/jpeg', 0.92);
      });

      void Promise.all([stillPromise, finalMotionPromise]).then(([stillBlob, finalFrameBlob]) => {
        if (!stillBlob) return;
        const frames = [...motionFramesRef.current];
        if (finalFrameBlob) {
          frames.push(finalFrameBlob);
        }
        motionFramesRef.current = [];
        setPendingReview({
          blob: stillBlob,
          previewUrl: instantPreviewDataUrl,
          motionFrames: frames,
          motionDurationMs: recordedDurationMs,
          slotIndex: slotIndexSnapshot,
          slotId: slotIdSnapshot,
        });
      });
    },
    [mirrorPreview]
  );

  const startCountdownCapture = useCallback(() => {
    if (mode !== 'camera' || cameraState !== 'ready' || activeCountdown !== null || pendingReview) {
      return;
    }

    clearAutoSequenceTimers();

    const targetSlot = template.slots[activeSlotIdx] ?? template.slots[0];
    const slotIndexSnapshot = activeSlotIdx;
    const slotIdSnapshot = targetSlot.id;

    const durationSeconds: CountdownOption = countdownSeconds;
    const durationMs = durationSeconds * 1000;
    const sampleIntervalMs =
      durationSeconds === 3 ? 180 : durationSeconds === 5 ? 220 : 340;

    // Reset motion buffer and begin live clip recording throughout the countdown
    stopMotionRecording();
    motionFramesRef.current = [];
    void sampleMotionFrame();
    motionTimerRef.current = setInterval(() => {
      if (motionFramesRef.current.length < 32) {
        void sampleMotionFrame();
      }
    }, sampleIntervalMs);

    let remaining: number = durationSeconds;
    setActiveCountdown(remaining);
    countdownTimerRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
        stopMotionRecording();
        setActiveCountdown(null);
        captureCurrentFrame(durationMs, slotIndexSnapshot, slotIdSnapshot);
      } else {
        setActiveCountdown(remaining);
      }
    }, 1000);
  }, [
    mode,
    cameraState,
    activeCountdown,
    pendingReview,
    template.slots,
    activeSlotIdx,
    countdownSeconds,
    clearAutoSequenceTimers,
    stopMotionRecording,
    sampleMotionFrame,
    captureCurrentFrame,
  ]);

  // Keep latest startCountdownCapture available for hands-free sequential auto-chaining
  useEffect(() => {
    startCountdownRef.current = startCountdownCapture;
  }, [startCountdownCapture]);

  const handleShutterClick = () => {
    startCountdownCapture();
  };

  const handleAcceptCapturedPhoto = useCallback(() => {
    if (!pendingReview) return;
    commitCapturedBlob(
      pendingReview.blob,
      pendingReview.previewUrl,
      pendingReview.motionFrames,
      pendingReview.motionDurationMs,
      pendingReview.slotIndex
    );
  }, [pendingReview, commitCapturedBlob]);

  // Keep latest accept handler for automatic post-shot progression
  useEffect(() => {
    acceptPendingRef.current = handleAcceptCapturedPhoto;
  }, [handleAcceptCapturedPhoto]);

  // Automatically continue to the next shot after a 2.4s glance if user is happy with the photo
  useEffect(() => {
    if (!pendingReview) return;
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    autoAdvanceTimerRef.current = setTimeout(() => {
      autoAdvanceTimerRef.current = null;
      acceptPendingRef.current?.();
    }, AUTO_ADVANCE_MS);

    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    };
  }, [pendingReview]);

  const handleRetakePending = () => {
    if (!pendingReview) return;
    clearAutoSequenceTimers();
    const retakeIdx = pendingReview.slotIndex;
    const retakeId = pendingReview.slotId;
    setPendingReview(null);
    motionFramesRef.current = [];
    // Stay locked on the exact slot in sequence so user can retake it right away
    setActiveSlotIdx(retakeIdx);
    setRetakingSlotId(retakeId);
    attachStreamToVideo(videoRef.current);
  };

  const handleFilesSelected = async (files: FileList | File[]) => {
    if (!project) return;
    const list = Array.from(files);
    const validFiles: File[] = [];
    for (const file of list) {
      const check = validateImageFile(file);
      if (!check.valid) {
        notify(check.error || 'Invalid file', 'error');
      } else {
        validFiles.push(file);
      }
    }
    if (validFiles.length === 0) return;

    const currentFilled = new Set(project.photos.map((p) => p.slotId));
    const activeSlot = template.slots[activeSlotIdx];

    let targetSlots = template.slots.filter((s) => !currentFilled.has(s.id));
    if (validFiles.length === 1 && activeSlot) {
      targetSlots = [activeSlot];
    } else if (targetSlots.length < validFiles.length) {
      targetSlots = [
        ...targetSlots,
        ...template.slots.filter((s) => currentFilled.has(s.id)),
      ];
    }

    let assignedCount = 0;
    for (let i = 0; i < validFiles.length && i < targetSlots.length; i++) {
      const stored = await saveLocalAsset(project.id, validFiles[i]);
      assignPhotoToSlot(targetSlots[i].id, stored.id);
      setRecentlyFilledSlotId(targetSlots[i].id);
      assignedCount++;
    }
    setRetakingSlotId(null);

    notify(
      `Added ${assignedCount} photo${assignedCount > 1 ? 's' : ''} to your session.`,
      'success'
    );
    setMode('camera');
  };

  const handleLoadSamplePhotos = async () => {
    if (!project) return;
    try {
      for (let i = 0; i < template.slots.length; i++) {
        const sample = SAMPLE_STUDIO_PHOTOS[i % SAMPLE_STUDIO_PHOTOS.length];
        const stored = await saveAssetFromUrl(project.id, sample.url);
        assignPhotoToSlot(template.slots[i].id, stored.id);
      }
      setRetakingSlotId(null);
      notify(`Loaded ${template.slots.length} sample studio photos!`, 'success');
    } catch {
      notify('Could not load sample photos.', 'error');
    }
  };

  if (!project) {
    return (
      <div className="h-dvh w-full bg-[#0D0E13] text-white/75 flex items-center justify-center text-sm">
        Preparing camera studio…
      </div>
    );
  }

  const totalSlots = template.frameCount;
  const capturedIds = new Set([
    ...project.photos.map((p) => p.slotId),
    ...Object.keys(slotThumbUrls),
  ]);
  const capturedCount = Math.min(totalSlots, capturedIds.size);
  const allCaptured = capturedCount >= totalSlots;
  const activeSlot = template.slots[activeSlotIdx] ?? template.slots[0];
  const isRetakingActive =
    retakingSlotId === activeSlot.id || (allCaptured && capturedIds.has(activeSlot.id));

  const goToStep = (step: GuidedStepNumber) => {
    stopCamera();
    if (step === 1) navigate({ name: 'choose-grid', projectId: project.id });
    else if (step === 2)
      navigate({ name: 'choose-frame', frameCount: project.frameCount, projectId: project.id });
    else if (step === 4) navigate({ name: 'review', projectId: project.id });
    else if (step === 5) navigate({ name: 'editor', projectId: project.id });
    else if (step === 6) navigate({ name: 'preview', projectId: project.id });
    else if (step === 7) navigate({ name: 'export', projectId: project.id });
  };

  const goToReview = () => {
    stopCamera();
    navigate({ name: 'review', projectId: project.id });
  };

  const goBackToFrame = () => {
    stopCamera();
    navigate({
      name: 'choose-frame',
      frameCount: project.frameCount,
      projectId: project.id,
    });
  };

  return (
    <div className="relative h-dvh w-full bg-[#0D0E13] text-white overflow-hidden select-none">
      {/* FULL-BLEED EDGE-TO-EDGE CAMERA STAGE (Occupies 100% of viewport) */}
      <div className="absolute inset-0 bg-[#0D0E13] flex items-center justify-center">
        {mode === 'camera' ? (
          <>
            <video
              ref={setVideoNode}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover transform-gpu will-change-transform ${
                mirrorPreview ? 'scale-x-[-1]' : ''
              } ${cameraState !== 'ready' ? 'opacity-0' : 'opacity-100'}`}
            />

            {/* Subtle Viewfinder Corner Brackets when live */}
            {cameraState === 'ready' && !pendingReview && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 sm:inset-x-12 top-16 bottom-28 sm:bottom-24 max-w-5xl mx-auto"
              >
                <span className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-white/25 rounded-tl-lg" />
                <span className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-white/25 rounded-tr-lg" />
                <span className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-white/25 rounded-bl-lg" />
                <span className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-white/25 rounded-br-lg" />
              </div>
            )}

            {/* Requesting Camera State */}
            {cameraState === 'requesting' && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-white p-6 text-center bg-[#12131A]">
                <Camera className="w-9 h-9 mb-3 text-[#FF6B8A]" />
                <p className="text-sm font-semibold">Starting camera…</p>
                <p className="text-xs text-white/55 mt-1">
                  Allow camera access when prompted by your browser
                </p>
              </div>
            )}

            {/* Camera Error Fallback State */}
            {cameraState === 'error' && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-white p-6 text-center bg-[#12131A]">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-3">
                  <CameraOff className="w-6 h-6 text-[#FFB45B]" />
                </div>
                <h2 className="font-display text-lg font-bold mb-1.5">Camera Unavailable</h2>
                <p className="text-xs sm:text-sm text-white/70 max-w-sm mb-5 leading-relaxed">
                  {cameraError}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void startCamera(selectedDeviceId || undefined)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                  >
                    Retry Camera
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('upload')}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-[#FF6B8A] hover:bg-[#E85272] text-white text-xs font-semibold cursor-pointer"
                  >
                    Upload Photos Instead
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleLoadSamplePhotos()}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-white/85 text-xs font-semibold cursor-pointer"
                  >
                    Use Sample Photos
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Minimalist Dark Upload Fallback Stage */
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFiles(true);
            }}
            onDragLeave={() => setIsDraggingFiles(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFiles(false);
              if (e.dataTransfer.files.length > 0) {
                void handleFilesSelected(e.dataTransfer.files);
              }
            }}
            className={`w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 text-center transition-colors ${
              isDraggingFiles ? 'bg-[#FF6B8A]/10' : 'bg-[#12131A]'
            }`}
          >
            <div className="max-w-md w-full rounded-3xl border-2 border-dashed border-white/18 bg-white/4 p-8 flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-[#FF6B8A]/18 text-[#FF6B8A] flex items-center justify-center mb-4">
                <Upload className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white mb-1.5">
                Upload Your Moments
              </h2>
              <p className="text-xs sm:text-sm text-white/65 max-w-sm mb-6 leading-relaxed">
                Choose up to {totalSlots} photos (JPG, PNG, WebP) from your device. Originals stay private on your device.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[#FF6B8A] hover:bg-[#E85272] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Choose Photos
                </button>
                <button
                  type="button"
                  onClick={() => setMode('camera')}
                  className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/18 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Back to Camera
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hidden File Input for Quick Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            void handleFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* PENDING CAPTURE QUICK REVIEW OVERLAY (Auto-continues to next slot after 2.4s if OK) */}
      <AnimatePresence>
        {pendingReview && (() => {
          const previewFilled = new Set(capturedIds);
          previewFilled.add(pendingReview.slotId);
          const nextAfter = template.slots.findIndex(
            (s, i) => i > pendingReview.slotIndex && !previewFilled.has(s.id)
          );
          const nextSlotIdx =
            nextAfter >= 0
              ? nextAfter
              : template.slots.findIndex((s) => !previewFilled.has(s.id));
          const hasNextSlot = nextSlotIdx >= 0;

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-0 z-30 bg-[#0D0E13]"
            >
              <img
                src={pendingReview.previewUrl}
                alt={`Captured preview for slot ${pendingReview.slotIndex + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 pt-20 pb-6 px-5 sm:px-8 bg-gradient-to-t from-black/92 via-black/60 to-transparent">
                <div className="max-w-3xl mx-auto space-y-3.5">
                  {/* Smooth Auto-Advance Progress Indicator */}
                  <div className="h-1 w-full rounded-full bg-white/18 overflow-hidden">
                    <motion.div
                      key={`${pendingReview.slotId}-${pendingReview.previewUrl.length}`}
                      initial={{ scaleX: 1 }}
                      animate={{ scaleX: 0 }}
                      transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full bg-[#FF6B8A]"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-center sm:text-left">
                      <p className="font-display text-base sm:text-lg font-bold text-white tabular-nums">
                        Shot {pendingReview.slotIndex + 1} captured!
                      </p>
                      <p className="text-xs text-white/75 tabular-nums">
                        {hasNextSlot
                          ? `Auto-continuing to Shot ${nextSlotIdx + 1} of ${totalSlots}…`
                          : `Auto-saving shot ${pendingReview.slotIndex + 1} of ${totalSlots}…`}
                        {pendingReview.motionFrames.length > 1 &&
                          ` · ${Math.round(pendingReview.motionDurationMs / 1000)}s motion recorded`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={handleRetakePending}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-2xl bg-white/16 hover:bg-white/24 backdrop-blur-md text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Retake Shot {pendingReview.slotIndex + 1}
                      </button>
                      <button
                        type="button"
                        onClick={handleAcceptCapturedPhoto}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#FF6B8A] hover:bg-[#E85272] text-white text-sm font-semibold shadow-lg transition-colors cursor-pointer"
                      >
                        {hasNextSlot ? (
                          <>
                            <span>Next · Shot {nextSlotIdx + 1}</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 stroke-[2.5]" />
                            <span>Keep Shot</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* SHUTTER FLASH OVERLAY */}
      <AnimatePresence>
        {flashActive && (
          <motion.div
            initial={{ opacity: 0.95 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 z-40 bg-white pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* LARGE ANIMATED CENTER COUNTDOWN OVERLAY */}
      <AnimatePresence mode="wait">
        {activeCountdown !== null && (
          <motion.div
            key={activeCountdown}
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.25 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-35 bg-black/25 flex flex-col items-center justify-center gap-3 pointer-events-none"
          >
            <div className="px-3.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-bold text-white/90 tabular-nums">
              Shot {activeSlotIdx + 1} of {totalSlots}
            </div>
            <span className="font-display text-[7.5rem] sm:text-[10rem] font-bold text-white drop-shadow-[0_8px_32px_rgba(0,0,0,0.65)] tabular-nums leading-none">
              {activeCountdown}
            </span>
            <div className="flex items-center gap-2 pointer-events-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs font-semibold text-white/95">
                <span className="w-2 h-2 rounded-full bg-[#FF4D6D] animate-pulse" />
                <span>Recording live motion ({countdownSeconds}s)</span>
              </div>
              <button
                type="button"
                onClick={handleCancelCountdown}
                aria-label="Cancel countdown"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/18 text-xs font-semibold text-white/85 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Stop
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BRIEF NEXT-SHOT TRANSITION INDICATOR */}
      <AnimatePresence>
        {isAutoTransitioning && activeCountdown === null && !pendingReview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
          >
            <div className="px-5 py-2.5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/18 font-display text-lg sm:text-xl font-bold text-white shadow-xl tabular-nums">
              Get ready · Shot {activeSlotIdx + 1} of {totalSlots}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SINGLE FLOATING TOP HUD BAR (Translucent scrim — no stacked double headers!) */}
      <header className="absolute inset-x-0 top-0 z-20 px-3 sm:px-6 pt-3 pb-7 bg-gradient-to-b from-black/75 via-black/35 to-transparent pointer-events-none">
        <div className="flex items-center justify-between gap-3 pointer-events-auto">
          {/* Left: Back + Active Shot Status */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={goBackToFrame}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/12 text-xs font-semibold text-white/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Frame</span>
            </button>

            <div className="px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/12 text-xs font-semibold text-white tabular-nums whitespace-nowrap truncate">
              {isRetakingActive
                ? `Retaking Shot ${activeSlotIdx + 1}/${totalSlots}`
                : `Shot ${activeSlotIdx + 1} of ${totalSlots}`}
              <span className="hidden sm:inline text-white/60">
                {' '}· {capturedCount}/{totalSlots} captured
              </span>
            </div>
          </div>

          {/* Center (Desktop): Ultra-Compact Inline 7-Step Progress Dots */}
          <nav
            aria-label="Photobooth steps"
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/12"
          >
            {GUIDED_STEPS.map((item) => {
              const isCompleted = item.step < 3;
              const isActive = item.step === 3;
              const clickable = item.step === 1 || item.step === 2 || (item.step === 4 && capturedCount > 0);
              return (
                <button
                  key={item.step}
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && goToStep(item.step)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FF6B8A] text-white'
                      : isCompleted
                        ? 'text-[#8CD8B5] hover:bg-white/10 cursor-pointer'
                        : clickable
                          ? 'text-white/75 hover:bg-white/10 cursor-pointer'
                          : 'text-white/40 cursor-default'
                  }`}
                >
                  <span className="tabular-nums">{item.step}</span>
                  {(isActive || isCompleted) && <span>{item.shortLabel}</span>}
                </button>
              );
            })}
          </nav>

          {/* Right: Quiet Samples + Review Action */}
          <div className="flex items-center gap-2 shrink-0">
            {capturedCount === 0 && (
              <button
                type="button"
                onClick={() => void handleLoadSamplePhotos()}
                title="Load sample studio photos"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/12 text-xs font-semibold text-white/85 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FFD95C]" />
                Samples
              </button>
            )}

            <button
              type="button"
              disabled={capturedCount === 0}
              onClick={goToReview}
              className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-semibold backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                allCaptured
                  ? 'bg-[#FF6B8A] text-white hover:bg-[#E85272] shadow-md'
                  : 'bg-black/45 border border-white/14 text-white/85 hover:bg-black/65 disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              <span>Review</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* FLOATING ALL-CAPTURED COMPLETION BANNER (Sits cleanly above bottom dock) */}
      <AnimatePresence>
        {allCaptured && !pendingReview && !retakingSlotId && activeCountdown === null && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-4 bottom-36 md:bottom-28 z-20 flex justify-center pointer-events-none"
          >
            <div className="pointer-events-auto flex flex-col sm:flex-row items-center gap-3 px-5 py-3 rounded-2xl bg-[#14151D]/88 backdrop-blur-md border border-white/15 shadow-2xl">
              <div className="text-center sm:text-left">
                <div className="font-display text-sm sm:text-base font-bold text-white">
                  All Moments Captured!
                </div>
                <p className="text-[11px] text-white/70">
                  Tap any thumbnail below to retake, or continue to review.
                </p>
              </div>
              <button
                type="button"
                onClick={goToReview}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[40px] px-5 py-2 rounded-xl bg-[#FF6B8A] hover:bg-[#E85272] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Continue to Review
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING BOTTOM CAMERA DOCK (Single sleek bar on desktop; compact 2-row on mobile) */}
      {!pendingReview && (
        <div className="absolute inset-x-0 bottom-0 z-20 pt-10 pb-3 sm:pb-4 px-3 sm:px-6 bg-gradient-to-t from-black/88 via-black/50 to-transparent pointer-events-none">
          <div className="max-w-6xl mx-auto flex flex-col md:grid md:grid-cols-12 items-center gap-3 pointer-events-auto">
            {/* Desktop Left / Mobile Bottom: Compact Horizontal Thumbnail Strip */}
            <div className="order-2 md:order-1 md:col-span-4 w-full flex items-center justify-center md:justify-start gap-1.5 sm:gap-2 overflow-x-auto py-0.5">
              {template.slots.map((slot, idx) => {
                const thumbUrl = slotThumbUrls[slot.id];
                const isCaptured = Boolean(thumbUrl);
                const isActive = activeSlotIdx === idx;
                const isRetaking = retakingSlotId === slot.id && isActive;
                const justFilled = recentlyFilledSlotId === slot.id;

                return (
                  <motion.button
                    key={slot.id}
                    type="button"
                    animate={justFilled ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                    transition={{ duration: 0.28 }}
                    onClick={() => {
                      if (pendingReview) return;
                      handleCancelCountdown();
                      setActiveSlotIdx(idx);
                      setRetakingSlotId(isCaptured ? slot.id : null);
                      if (mode !== 'camera') setMode('camera');
                    }}
                    aria-label={`Slot ${idx + 1}: ${isCaptured ? 'Captured, tap to retake' : 'Empty'}`}
                    className={`relative w-12 h-10 sm:w-14 sm:h-11 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      isRetaking
                        ? 'border-[#FFB45B] ring-2 ring-[#FFB45B]/40'
                        : isActive
                          ? 'border-[#FF6B8A] ring-2 ring-[#FF6B8A]/40'
                          : isCaptured
                            ? 'border-white/35 hover:border-white/70'
                            : 'border-dashed border-white/25 bg-black/35 hover:border-white/45'
                    }`}
                  >
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={`Slot ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/65">
                        <span className="text-xs font-bold tabular-nums">{idx + 1}</span>
                      </div>
                    )}

                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center tabular-nums ${
                        isRetaking
                          ? 'bg-[#FFB45B] text-[#121318]'
                          : isActive
                            ? 'bg-[#FF6B8A] text-white'
                            : 'bg-black/65 text-white/90'
                      }`}
                    >
                      {idx + 1}
                    </span>

                    {isCaptured && !isRetaking && (
                      <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#207751] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Center: Timer (3s / 5s / 10s only) + Candy Pink Shutter + Secondary Controls */}
            <div className="order-1 md:order-2 md:col-span-5 flex items-center justify-center gap-2 sm:gap-3">
              {/* Strict 3s / 5s / 10s Countdown Selector (No manual 0s capture) */}
              <div
                role="group"
                aria-label="Countdown timer duration"
                className="inline-flex items-center h-11 p-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15"
              >
                <Timer className="w-3.5 h-3.5 text-white/70 ml-1.5 mr-1 shrink-0 hidden sm:block" />
                {COUNTDOWN_OPTIONS.map((sec) => {
                  const active = countdownSeconds === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      disabled={activeCountdown !== null}
                      onClick={() => setCountdownSeconds(sec)}
                      aria-pressed={active}
                      className={`h-9 px-2.5 rounded-full text-[11px] font-bold tabular-nums transition-colors cursor-pointer disabled:opacity-50 ${
                        active
                          ? 'bg-[#FF6B8A] text-white shadow-xs'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {sec}s
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setMirrorPreview((v) => !v)}
                title={mirrorPreview ? 'Mirror preview: On' : 'Mirror preview: Off'}
                aria-label="Toggle mirror preview"
                aria-pressed={mirrorPreview}
                className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                  mirrorPreview
                    ? 'bg-white/22 border-white/30 text-white'
                    : 'bg-black/50 border-white/14 text-white/70 hover:bg-black/70 hover:text-white'
                }`}
              >
                <FlipHorizontal2 className="w-4 h-4" />
              </button>

              {/* Prominent Candy Pink Shutter Button */}
              <button
                type="button"
                disabled={
                  mode !== 'camera' ||
                  cameraState !== 'ready' ||
                  activeCountdown !== null ||
                  isAutoTransitioning
                }
                onClick={handleShutterClick}
                aria-label={`Capture photo for slot ${activeSlotIdx + 1}`}
                className="relative w-[68px] h-[68px] rounded-full p-1.5 bg-white/20 ring-2 ring-[#FF6B8A]/80 hover:ring-[#FF6B8A] disabled:opacity-40 active:scale-95 transition-all shrink-0 cursor-pointer flex items-center justify-center shadow-xl"
              >
                <span className="w-full h-full rounded-full bg-[#FF6B8A] hover:bg-[#E85272] flex items-center justify-center shadow-[0_6px_24px_rgba(255,107,138,0.5)] transition-colors">
                  <Camera className="w-6 h-6 text-white" />
                </span>
              </button>

              {devices.length > 1 && (
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  title="Switch camera"
                  aria-label="Switch camera"
                  className="w-11 h-11 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/14 text-white/90 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}

              {torchSupported && (
                <button
                  type="button"
                  onClick={() => void handleToggleTorch()}
                  title={torchEnabled ? 'Turn flash off' : 'Turn flash on'}
                  aria-label="Toggle camera flash"
                  aria-pressed={torchEnabled}
                  className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                    torchEnabled
                      ? 'bg-[#FFD95C] border-[#FFD95C] text-[#121318]'
                      : 'bg-black/50 border-white/14 text-white/90 hover:bg-black/70'
                  }`}
                >
                  {torchEnabled ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
                </button>
              )}

              <button
                type="button"
                onClick={() => setMode((m) => (m === 'camera' ? 'upload' : 'camera'))}
                title={mode === 'camera' ? 'Upload photos from device' : 'Return to live camera'}
                aria-label={mode === 'camera' ? 'Upload photos from device' : 'Return to live camera'}
                className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                  mode === 'upload'
                    ? 'bg-[#FF6B8A] border-[#FF6B8A] text-white'
                    : 'bg-black/50 border-white/14 text-white/90 hover:bg-black/70'
                }`}
              >
                {mode === 'upload' ? (
                  <Camera className="w-4 h-4" />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Desktop Right: Quiet Status & Quick Next Hint */}
            <div className="hidden md:flex md:order-3 md:col-span-3 items-center justify-end gap-3 text-right">
              <div className="px-3.5 py-2 rounded-2xl bg-black/45 backdrop-blur-md border border-white/12">
                <div className="text-xs font-bold text-white tabular-nums">
                  {capturedCount} of {totalSlots} captured
                </div>
                <div className="text-[11px] text-white/60 truncate max-w-[160px]">
                  {template.name}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
