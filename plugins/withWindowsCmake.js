const { withAppBuildGradle } = require("expo/config-plugins");

// CMake hashes long object paths early enough for the Android SDK's Windows Ninja.
module.exports = function withWindowsCmake(config) {
  return withAppBuildGradle(config, (result) => {
    const marker = "// MediRecord: Windows CMake object paths";
    if (!result.modResults.contents.includes(marker)) {
      result.modResults.contents += `
${marker}
if (System.getProperty("os.name").toLowerCase().contains("windows")) {
    android.defaultConfig.externalNativeBuild.cmake.arguments "-DCMAKE_OBJECT_PATH_MAX=245"
}
`;
    }
    return result;
  });
};
