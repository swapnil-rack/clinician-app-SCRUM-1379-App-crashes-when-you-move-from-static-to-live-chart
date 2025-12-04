#rm -rf ./node_modules
#rm -rf ./package-lock.json
#rm -rf ./android/app/build/outputs/*
#rm -rf ./android/app/src/main/assets/*
npm install
cd android
.\gradlew clean 
cd ..
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle
cd android
./gradlew assembleRelease
cd ..
mv .\android\app\build\outputs\apk\release\app-release.apk .\android\app\build\outputs\apk\release\CJ-Sales.apk
