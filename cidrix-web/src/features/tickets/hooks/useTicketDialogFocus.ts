import { useEffect } from 'react'
import type { RefObject } from 'react'

function focusableElements(dialog: HTMLElement): HTMLElement[] {
  return Array.from(dialog.querySelectorAll<HTMLElement>(
    'button, input, textarea, select, a[href], [tabindex], [contenteditable="true"]',
  )).filter((element) => element.tabIndex >= 0 && !element.matches(':disabled')
    && !element.closest('[hidden], [inert]')
    && getComputedStyle(element).display !== 'none'
    && getComputedStyle(element).visibility !== 'hidden')
}

export function useTicketDialogFocus(
  open: boolean,
  dialogRef: RefObject<HTMLDivElement | null>,
  initialFocusRef?: RefObject<HTMLElement | null>,
  returnFocusRef?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    const previousFocus = returnFocusRef?.current ?? document.activeElement
    const previousOverflow = document.body.style.overflow
    const background: { element: Element; inert: string | null }[] = []
    // Aísla solo hermanos: el diálogo está dentro de la aplicación, no en un portal.
    let branch: Element = dialog
    while (branch.parentElement) {
      for (const sibling of Array.from(branch.parentElement.children)) {
        if (sibling === branch) continue
        background.push({ element: sibling, inert: sibling.getAttribute('inert') })
        sibling.setAttribute('inert', '')
      }
      if (branch.parentElement === document.body) break
      branch = branch.parentElement
    }
    document.body.style.overflow = 'hidden'
    const focusInside = () => (focusableElements(dialog)[0] ?? dialog).focus()
    if (initialFocusRef?.current) initialFocusRef.current.focus()
    else focusInside()

    function trapTab(event: KeyboardEvent) {
      if (event.key !== 'Tab') return
      const elements = focusableElements(dialog!)
      const first = elements[0]
      const last = elements.at(-1)
      if (!first || !last) {
        event.preventDefault()
        dialog!.focus()
      } else if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !dialog!.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }
    function containFocus(event: FocusEvent) {
      if (event.target instanceof Node && !dialog!.contains(event.target)) focusInside()
    }
    document.addEventListener('keydown', trapTab)
    document.addEventListener('focusin', containFocus)
    return () => {
      document.removeEventListener('keydown', trapTab)
      document.removeEventListener('focusin', containFocus)
      background.forEach(({ element, inert }) => {
        if (inert === null) element.removeAttribute('inert')
        else element.setAttribute('inert', inert)
      })
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && previousFocus !== document.body
        && previousFocus.isConnected && !previousFocus.matches(':disabled')
        && !previousFocus.closest('[inert]')) {
        previousFocus.focus()
      } else {
        const main = document.querySelector('main')
        if (!main) return
        const previousTabIndex = main.getAttribute('tabindex')
        main.tabIndex = -1
        main.focus()
        if (previousTabIndex === null) main.removeAttribute('tabindex')
        else main.setAttribute('tabindex', previousTabIndex)
      }
    }
  }, [dialogRef, initialFocusRef, open, returnFocusRef])
}
