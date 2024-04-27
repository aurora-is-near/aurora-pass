import ExpoPreviousAppSwitcher from "./src/ExpoPreviousAppSwitcherModule"

export async function switchBack(): Promise<void> {
  return ExpoPreviousAppSwitcher.switchBack()
}
