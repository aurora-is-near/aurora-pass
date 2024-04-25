#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(ExpoPreviousAppSwitcher, NSObject)

RCT_EXTERN_METHOD(switchBack: (RCTPromiseResolveBlock)resolver rejecter: (RCTPromiseRejectBlock)rejecter)

@end
