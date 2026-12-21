import { useEffect, useState } from "react";
import useMeetingPrefsStore from "@/store/meetingPrefs";
import { type VideoPreset, VideoPresets } from "livekit-client";

export const loadVideoResolutions = async (
  deviceId: string,
): Promise<VideoPreset[]> => {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      deviceId: { ideal: deviceId },
    },
  });

  try {
    const track = stream.getVideoTracks()[0];
    const { width, height } = track?.getCapabilities() ?? {};

    return Object.values(VideoPresets).filter(
      (preset) =>
        preset.width <= Math.min(width?.max ?? 1920) &&
        preset.height <= Math.min(height?.max ?? 1080),
    );
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
};

export const useVideoResolutions = (deviceId?: string): VideoPreset[] => {
  const setVideoPrefs = useMeetingPrefsStore((state) => state.setVideoPrefs);
  const [resolutions, setResolutions] = useState<VideoPreset[]>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const loadedResolutions =
        !deviceId || !navigator.mediaDevices
          ? []
          : await loadVideoResolutions(deviceId).catch(() => []);

      if (cancelled) return;

      setResolutions(loadedResolutions);

      const highestRes = loadedResolutions.at(-1);
      if (!highestRes) return;

      const selectedResolution = useMeetingPrefsStore.getState().resolution;
      if (!selectedResolution) {
        setVideoPrefs({
          resolution: {
            width: Math.min(highestRes.width, 1920),
            height: Math.min(highestRes.height, 1080),
            frameRate: highestRes.encoding.maxFramerate,
          },
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [deviceId, setVideoPrefs]);

  return resolutions;
};
