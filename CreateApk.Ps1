(Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
rm -r -fo .\node_modules\*; rm -r -fo .\package-lock.json; 
rm -r -fo  .\android\app\build\outputs\*.*; rm -r -fo .\android\app\src\main\assets\*.*;
(Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
npm install
(Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
cd android
.\gradlew clean 
(Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
cd ..
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle
cd android
(Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
#./gradlew bumpPatchVersion
# ./gradlew bumpMinorVersion
# ./gradlew bumpMajorVersion   
./gradlew assembleRelease
(Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
cd ..
mv .\android\app\build\outputs\apk\release\app-release.apk .\android\app\build\outputs\apk\release\CJ-Sales.apk
(Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
Read-Host -Prompt "Press any key to continue"