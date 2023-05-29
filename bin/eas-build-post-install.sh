if [[ "$EAS_BUILD_PROFILE" = "production" ]]; then
  cp ./firebase/google-services-uat.json google-services.json
  cp ./firebase/GoogleService-Info-Uat.plist GoogleService-Info.plist
else
  cp ./firebase/google-services.json google-services.json
  cp ./firebase/GoogleService-Info.plist GoogleService-Info.plist
fi
