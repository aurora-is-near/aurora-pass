import ExpoModulesCore
import UIKit

@objc private protocol PrivateSelectors: NSObjectProtocol {
  var destinations: [NSNumber] { get }
  func sendResponseForDestination(_ destination: NSNumber)
}

public class ExpoPreviousAppSwitcherModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ExpoPreviousAppSwitcher")

    AsyncFunction("switchBack") { (
			title: String?,
			message: String?,
			promise: Promise
		) -> Void in
			// Switching back to the previous app is not possible on iOS 17 and above.
      if #available(iOS 17.0, *) {
				DispatchQueue.main.async {
					let alertController = UIAlertController(
						title: title ?? "Return to app",
						message: message ?? "Please return to the app to continue.",
						preferredStyle: .alert
					)

					alertController.addAction(UIAlertAction(title: "OK", style: .default, handler: nil))

					// Get the root view controller to present the alert
					guard let rootViewController = UIApplication.shared.keyWindow?.rootViewController else {
						promise.reject("VIEW_CONTROLLER_ERROR", "Failed to retrieve root view controller.")
						return
					}

					rootViewController.present(alertController, animated: true, completion: nil)
				}

        promise.resolve(nil)

				return
      }

      guard
        let sysNavIvar = class_getInstanceVariable(UIApplication.self, "_systemNavigationAction"),
        let action = object_getIvar(UIApplication.shared, sysNavIvar) as? NSObject,
        let destinations = action.perform(#selector(getter: PrivateSelectors.destinations))?
          .takeUnretainedValue() as? [NSNumber],
        let firstDestination = destinations.first
      else {
        promise.reject("NO_NAVIGATION_ACTION", "System navigation action or destination not found.")

        return
      }

      action.perform(#selector(PrivateSelectors.sendResponseForDestination), with: firstDestination)
      promise.resolve(nil)
    }
  }
}
