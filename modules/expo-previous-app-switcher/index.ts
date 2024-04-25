import ExpoPreviousAppSwitcher from "./src/ExpoPreviousAppSwitcher"

export async function switchBack(): Promise<void> {
  return ExpoPreviousAppSwitcher.switchBack()
}
