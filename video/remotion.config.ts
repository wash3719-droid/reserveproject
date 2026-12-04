import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(16);
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setAudioCodec("aac");
Config.setAudioBitrate("320k");
// One tab only: with several tabs in parallel, Chromium sometimes captured frames before
// every layer was painted, so parts of the picture blinked out for single frames.
Config.setConcurrency(1);
Config.setChromiumOpenGlRenderer("angle");
