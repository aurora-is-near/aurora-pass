import ExpoPreviousAppSwitcherModule from "./src/ExpoPreviousAppSwitcherModule"

export async function switchBack(): Promise<void> {
  return ExpoPreviousAppSwitcherModule.switchBack()
}
