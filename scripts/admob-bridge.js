import { Capacitor } from "@capacitor/core";
import { AdMob, AdmobConsentStatus } from "@capacitor-community/admob";

const config = window.SNAPVILLE_AD_CONFIG || {};
const isAndroid = Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
let initialization = null;
let preparation = null;
let initialized = false;
let loaded = false;
let showing = false;
let privacyOptionsRequired = false;

async function initializeAds() {
  if (!isAndroid || !config.appId || !config.rewardedAdUnitId) return false;
  if (initialized) return true;
  if (!initialization) {
    initialization = (async () => {
      let consent = await AdMob.requestConsentInfo();
      if (consent.isConsentFormAvailable && consent.status === AdmobConsentStatus.REQUIRED) {
        consent = await AdMob.showConsentForm();
      }
      privacyOptionsRequired = consent.privacyOptionsRequirementStatus === "REQUIRED";
      if (!consent.canRequestAds) return false;
      await AdMob.initialize();
      initialized = true;
      return true;
    })().catch(() => {
      initialization = null;
      return false;
    });
  }
  return initialization;
}

async function prepareRewardedAd() {
  if (!await initializeAds()) return false;
  if (loaded) return true;
  if (preparation) return preparation;
  preparation = (async () => {
    try {
      await AdMob.prepareRewardVideoAd({
        adId: config.rewardedAdUnitId,
        isTesting: config.testMode === true
      });
      loaded = true;
      return true;
    } catch {
      loaded = false;
      return false;
    } finally {
      preparation = null;
    }
  })();
  return preparation;
}

async function showRewardedAd() {
  if (!isAndroid || showing) return false;
  if (!await prepareRewardedAd()) return false;
  showing = true;
  loaded = false;
  let earned = false;
  try {
    const reward = await AdMob.showRewardVideoAd();
    earned = Number(reward?.amount) >= 1;
  } catch {
    earned = false;
  } finally {
    showing = false;
  }
  void prepareRewardedAd();
  return earned;
}

async function showPrivacyOptions() {
  if (!isAndroid) return false;
  try {
    const consent = await AdMob.requestConsentInfo();
    privacyOptionsRequired = consent.privacyOptionsRequirementStatus === "REQUIRED";
    if (!privacyOptionsRequired) return false;
    await AdMob.showPrivacyOptionsForm();
    initialization = null;
    initialized = false;
    await initializeAds();
    return true;
  } catch {
    return false;
  }
}

window.snapvilleAds = Object.freeze({
  isAvailable: () => isAndroid,
  prepare: prepareRewardedAd,
  showRewardedAd,
  showPrivacyOptions,
  hasPrivacyOptions: () => privacyOptionsRequired
});
