package expo.modules.previousappswitcher

import android.content.Context
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ExpoPreviousAppSwitcherModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ExpoPreviousAppSwitcher")

    AsyncFunction("switchBack") {
      startActivity()
    }
  }

  private val currentActivity
  get() = requireNotNull(appContext.currentActivity)

  private fun startActivity() {
    currentActivity.moveTaskToBack(true)
  }
}
