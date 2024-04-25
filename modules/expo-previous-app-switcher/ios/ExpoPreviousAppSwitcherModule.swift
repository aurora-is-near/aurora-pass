import ExpoModulesCore

import Foundation
import UIKit
import React

@objc private protocol PrivateSelectors: NSObjectProtocol {
	var destinations: [NSNumber] { get }
	func sendResponseForDestination(_ destination: NSNumber)
}

public class ExpoPreviousAppSwitcherModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ExpoPreviousAppSwitcher")

		AsyncFunction("switchBack") { (message: String, promise: Promise) -> Void in
      guard
				let sysNavIvar = class_getInstanceVariable(UIApplication.self, "_systemNavigationAction"),
				let action = object_getIvar(UIApplication.shared, sysNavIvar) as? NSObject,
				let destinations = action.perform(#selector(getter: PrivateSelectors.destinations))?.takeUnretainedValue() as? [NSNumber],
				let firstDestination = destinations.first
			else {
				promise.reject("NO_NAVIGATION_ACTION", "System navigation action or destination not found.", nil)
				return
			}

			action.perform(#selector(PrivateSelectors.sendResponseForDestination), with: firstDestination)
			promise.resolve(nil)
    }
  }
}
