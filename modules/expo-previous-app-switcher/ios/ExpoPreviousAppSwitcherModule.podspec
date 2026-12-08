Pod::Spec.new do |s|
  s.name             = 'ExpoPreviousAppSwitcherModule'
  s.version          = '1.0.0'
  s.summary          = 'A local Expo module for switching to the previous app'
  s.description      = 'A local Expo module for switching to the previous app'
  s.author           = 'Alex Mendes'
  s.homepage         = 'https://docs.expo.dev/modules/'
  s.platforms        = { :ios => '16.4' }
  s.swift_version    = '5.4'
  s.source           = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = "**/*.{h,m,mm,swift}"
end
