(function () {
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyD10SZIoRg9ryjOwQ0i_0cUwvosdrhT5bg",
    authDomain: "iedc-project-71f22.firebaseapp.com",
    projectId: "iedc-project-71f22",
    storageBucket: "iedc-project-71f22.firebasestorage.app",
    messagingSenderId: "301950986690",
    appId: "1:301950986690:web:352eaab4f7baefa63e0e5b",
    measurementId: "G-L0HH6H9JQT",
  };

  function isConfigured(cfg) {
    if (!cfg || typeof cfg !== "object") return false;
    const required = ["apiKey", "authDomain", "projectId", "appId"];
    return required.every((key) => {
      const val = String(cfg[key] || "").trim();
      return Boolean(val) && !val.startsWith("YOUR_");
    });
  }

  window.IEDC_FIREBASE_CONFIG = FIREBASE_CONFIG;
  window.IEDC_IS_FIREBASE_CONFIGURED = isConfigured(FIREBASE_CONFIG);
})();
