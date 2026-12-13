import browser from 'scripts/browser';
import Events from '../../utils/events';
import { toBoolean } from '../../utils/string';

import { MediaType } from '@jellyfin/sdk/lib/generated-client/models/media-type';

/** Values accepted by {@link AppSettings.set}. They are stored with `String(value)`. */
type SettingValue = string | number | boolean | null | undefined;

class AppSettings {
    private getKey(name: string, userId?: string) {
        if (userId) {
            name = userId + '-' + name;
        }

        return name;
    }

    /**
     * Get or set 'Enable autologin' state
     * @param val - Flag to enable autologin.
     * @returns 'Enable autologin' state
     */
    enableAutoLogin(val?: boolean) {
        if (val !== undefined) {
            this.set('enableAutoLogin', val.toString());
        }

        return toBoolean(this.get('enableAutoLogin'), true);
    }

    /**
     * Get or set 'Enable gamepad' state.
     * @param val - Flag to enable 'Enable Gamepad' or undefined.
     * @returns 'Enable gamepad' state.
     */
    enableGamepad(val?: boolean) {
        if (val !== undefined) {
            this.set('enableGamepad', val.toString());
        }

        return toBoolean(this.get('enableGamepad'), false);
    }

    /**
     * Get or set 'Enable smooth scroll' state.
     * @param val - Flag to enable 'Enable smooth scroll' or undefined.
     * @returns 'Enable smooth scroll' state.
     */
    enableSmoothScroll(val?: boolean) {
        if (val !== undefined) {
            this.set('enableSmoothScroll', val.toString());
        }

        return toBoolean(this.get('enableSmoothScroll'), !!browser.tizen);
    }

    /**
     * Get or set 'Enable system external players' state.
     * @param val - Flag to enable system external players or undefined.
     * @returns 'Enable system external players' state.
     */
    enableSystemExternalPlayers(val?: boolean) {
        if (val !== undefined) {
            this.set('enableSystemExternalPlayers', val.toString());
        }

        return toBoolean(this.get('enableSystemExternalPlayers'), false);
    }

    /**
     * Get or set 'Automatic bitrate detection' state for a network and media type.
     * Always enabled for in-network audio.
     * @param isInNetwork - Whether the server is on the local network (may be undefined when unknown).
     * @param mediaType - Media type, or null/undefined when there is no active stream.
     * @param val - Flag to enable automatic bitrate detection or undefined.
     * @returns 'Automatic bitrate detection' state.
     */
    enableAutomaticBitrateDetection(isInNetwork: boolean | undefined, mediaType: MediaType | null | undefined, val?: boolean) {
        const isInNetworkAudio = !!isInNetwork && mediaType === MediaType.Audio;
        const key = `enableautobitratebitrate-${mediaType}-${isInNetwork}`;
        if (val !== undefined) {
            this.set(key, (isInNetworkAudio || val).toString());
        }

        if (isInNetworkAudio) {
            return true;
        }

        return toBoolean(this.get(key), true);
    }

    /**
     * Get or set the maximum streaming bitrate for a network and media type.
     * In-network audio is never limited.
     * @param isInNetwork - Whether the server is on the local network (may be undefined when unknown).
     * @param mediaType - Media type, or null/undefined when there is no active stream.
     * @param val - Maximum bitrate (number or numeric string) or undefined.
     * @returns Maximum streaming bitrate.
     */
    maxStreamingBitrate(isInNetwork: boolean | undefined, mediaType: MediaType | null | undefined, val?: number | string) {
        const isInNetworkAudio = !!isInNetwork && mediaType === MediaType.Audio;
        const key = `maxbitrate-${mediaType}-${isInNetwork}`;
        // In-network audio is always a max value, so nothing is stored for it
        if (val !== undefined && !isInNetworkAudio) {
            this.set(key, val);
        }

        if (isInNetworkAudio) {
            // return a huge number so that it always direct plays
            return 150000000;
        }

        return parseInt(this.get(key) ?? '', 10) || 1500000;
    }

    /**
     * Get or set the maximum bitrate for static (non-transcoded) music.
     * @param val - Maximum bitrate or undefined.
     * @returns Maximum static music bitrate.
     */
    maxStaticMusicBitrate(val?: number) {
        if (val !== undefined) {
            this.set('maxStaticMusicBitrate', val);
        }

        return parseInt(this.get('maxStaticMusicBitrate') ?? '', 10) || 320000;
    }

    /**
     * Get or set the maximum Chromecast bitrate.
     * @param val - Maximum bitrate (number or numeric string; '' for automatic) or undefined.
     * @returns Maximum Chromecast bitrate, or null when automatic.
     */
    maxChromecastBitrate(val?: number | string) {
        if (val !== undefined) {
            this.set('chromecastBitrate1', val);
        }

        const stored = this.get('chromecastBitrate1');
        return stored ? parseInt(stored, 10) : null;
    }

    /**
     * Get or set 'Maximum video width'
     * @param val - Maximum video width (number or numeric string; '' for automatic) or undefined.
     * @returns Maximum video width, or 0 when automatic.
     */
    maxVideoWidth(val?: number | string) {
        if (val !== undefined) {
            this.set('maxVideoWidth', val);
        }

        return parseInt(this.get('maxVideoWidth') ?? '', 10) || 0;
    }

    /**
     * Get or set 'Limit maximum supported video resolution' state.
     * @param val - Flag to enable 'Limit maximum supported video resolution' or undefined.
     * @returns 'Limit maximum supported video resolution' state.
     */
    limitSupportedVideoResolution(val?: boolean) {
        if (val !== undefined) {
            this.set('limitSupportedVideoResolution', val.toString());
        }

        return toBoolean(this.get('limitSupportedVideoResolution'), false);
    }

    /**
     * Get or set preferred transcode video codec.
     * @param val - Preferred transcode video codec or undefined.
     * @returns Preferred transcode video codec.
     */
    preferredTranscodeVideoCodec(val?: string) {
        if (val !== undefined) {
            this.set('preferredTranscodeVideoCodec', val);
        }

        return this.get('preferredTranscodeVideoCodec') || '';
    }

    /**
     * Get or set preferred transcode audio codec in video playback.
     * @param val - Preferred transcode audio codec or undefined.
     * @returns Preferred transcode audio codec.
     */
    preferredTranscodeVideoAudioCodec(val?: string) {
        if (val !== undefined) {
            this.set('preferredTranscodeVideoAudioCodec', val);
        }

        return this.get('preferredTranscodeVideoAudioCodec') || '';
    }

    /**
     * Get or set 'Always burn in subtitle when transcoding' state.
     * @param val - Flag to enable 'Always burn in subtitle when transcoding' or undefined.
     * @returns 'Always burn in subtitle when transcoding' state.
     */
    alwaysBurnInSubtitleWhenTranscoding(val?: boolean) {
        if (val !== undefined) {
            this.set('alwaysBurnInSubtitleWhenTranscoding', val.toString());
        }

        return toBoolean(this.get('alwaysBurnInSubtitleWhenTranscoding'), false);
    }

    /**
     * Get or set 'Enable DTS' state.
     * @param val - Flag to enable 'Enable DTS' or undefined.
     * @returns 'Enable DTS' state.
     */
    enableDts(val?: boolean) {
        if (val !== undefined) {
            this.set('enableDts', val.toString());
        }

        return toBoolean(this.get('enableDts'), false);
    }

    /**
     * Get or set 'Enable TrueHD' state.
     * @param val - Flag to enable 'Enable TrueHD' or undefined.
     * @returns 'Enable TrueHD' state.
     */
    enableTrueHd(val?: boolean) {
        if (val !== undefined) {
            this.set('enableTrueHd', val.toString());
        }

        return toBoolean(this.get('enableTrueHd'), false);
    }

    /**
     * Get or set 'Enable H.264 High 10 Profile' state.
     * @param val - Flag to enable 'Enable H.264 High 10 Profile' or undefined.
     * @returns 'Enable H.264 High 10 Profile' state.
     */
    enableHi10p(val?: boolean) {
        if (val !== undefined) {
            this.set('enableHi10p', val.toString());
        }

        return toBoolean(this.get('enableHi10p'), false);
    }

    /**
     * Get or set 'Disable VBR audio encoding' state.
     * @param val - Flag to enable 'Disable VBR audio encoding' or undefined.
     * @returns 'Disable VBR audio encoding' state.
     */
    disableVbrAudio(val?: boolean) {
        if (val !== undefined) {
            this.set('disableVbrAudio', val.toString());
        }

        return toBoolean(this.get('disableVbrAudio'), false);
    }

    /**
     * Get or set 'Always remux FLAC audio files' state.
     * @param val - Flag to enable 'Always remux FLAC audio files' or undefined.
     * @returns 'Always remux FLAC audio files' state.
     */
    alwaysRemuxFlac(val?: boolean) {
        if (val !== undefined) {
            this.set('alwaysRemuxFlac', val.toString());
        }

        return toBoolean(this.get('alwaysRemuxFlac'), false);
    }

    /**
     * Get or set 'Always remux MP3 audio files' state.
     * @param val - Flag to enable 'Always remux MP3 audio files' or undefined.
     * @returns 'Always remux MP3 audio files' state.
     */
    alwaysRemuxMp3(val?: boolean) {
        if (val !== undefined) {
            this.set('alwaysRemuxMp3', val.toString());
        }

        return toBoolean(this.get('alwaysRemuxMp3'), false);
    }

    /**
     * Get or set the preferred video aspect ratio.
     * @param val - The aspect ratio or undefined.
     * @returns The saved aspect ratio state.
     */
    aspectRatio(val?: string) {
        if (val !== undefined) {
            this.set('aspectRatio', val);
        }

        return this.get('aspectRatio') || '';
    }

    /**
     * Store a setting and trigger 'change' when it changed.
     * @param name - Setting name.
     * @param value - Value to store; non-string values are stored with `String(value)`.
     * @param userId - Optional prefix (user id or namespace) for the storage key.
     */
    set(name: string, value: SettingValue, userId?: string): void {
        const currentValue = this.get(name, userId);

        if (currentValue !== String(value)) {
            localStorage.setItem(this.getKey(name, userId), String(value));

            Events.trigger(this, 'change', [name]);
        }
    }

    /**
     * Read a stored setting.
     * @param name - Setting name.
     * @param userId - Optional prefix (user id or namespace) for the storage key.
     * @returns The stored string, or null when unset.
     */
    get(name: string, userId?: string): string | null {
        return localStorage.getItem(this.getKey(name, userId));
    }
}

export default new AppSettings();
