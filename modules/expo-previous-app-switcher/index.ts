import ExpoPreviousAppSwitcher from "./src/ExpoPreviousAppSwitcherModule"

export async function switchBack(
  title?: string,
  message?: string
): Promise<void> {
  return ExpoPreviousAppSwitcher.switchBack(title, message)
}
