"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Popover } from "@base-ui/react/popover";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { MOBILE_QUERY, useMediaQuery } from "./use-media-query";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Elemento sob o qual o popover aparece no desktop. */
  anchor: React.RefObject<HTMLElement | null>;
  /** Para onde o foco volta ao fechar. */
  returnFocus?: HTMLElement | null;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** No celular: tela cheia (calendário) ou bottom sheet (hóspedes). */
  mobile?: "full" | "sheet";
  /** Elemento que recebe o foco ao abrir (padrão: primeiro focável). */
  initialFocus?: () => HTMLElement | null;
};

const closeButton =
  "-mr-2 -mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-mut transition-colors hover:bg-sand hover:text-ink focus-visible:outline-2 focus-visible:outline-sea";

/**
 * Popover no desktop e diálogo no celular (≤ 760px), com foco preso,
 * Esc e clique fora fechando, e o foco devolvido ao campo de origem.
 */
export function ResponsivePanel({
  open,
  onClose,
  anchor,
  returnFocus,
  title,
  description,
  children,
  className,
  mobile = "sheet",
  initialFocus,
}: Props) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const finalFocus = returnFocus ? { current: returnFocus } : true;
  const firstFocus = initialFocus ? () => initialFocus() ?? true : true;

  if (isMobile) {
    return (
      <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
        <Dialog.Portal>
          <Dialog.Backdrop className="site fixed inset-0 z-50 bg-ink/45 animate-fade-in" />
          <Dialog.Popup
            initialFocus={firstFocus}
            finalFocus={finalFocus}
            className={cn(
              "site fixed z-50 flex flex-col bg-white font-site text-ink outline-none",
              mobile === "full"
                ? "inset-0 animate-fade-in"
                : "inset-x-0 bottom-0 max-h-[92svh] rounded-t-2xl animate-pop-in",
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-3 pt-5">
              <div>
                <Dialog.Title className="font-serif text-[26px] leading-tight">{title}</Dialog.Title>
                {description && (
                  <Dialog.Description className="mt-1 text-sm text-mut">{description}</Dialog.Description>
                )}
              </div>
              <Dialog.Close className={closeButton} aria-label="Fechar">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <div className={cn("flex-1 overflow-y-auto px-5 py-4", className)}>{children}</div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={(o) => !o && onClose()} modal="trap-focus">
      <Popover.Portal>
        <Popover.Positioner anchor={anchor} side="bottom" align="start" sideOffset={10} collisionPadding={16} className="z-50">
          <Popover.Popup
            initialFocus={firstFocus}
            finalFocus={finalFocus}
            className={cn(
              "site rounded-2xl bg-white px-[26px] pb-[18px] pt-[22px] font-site text-ink shadow-pop outline-none animate-pop-in",
              className,
            )}
          >
            <div className="mb-3 flex items-start justify-between gap-6">
              <div>
                <Popover.Title className="font-serif text-[26px] leading-tight">{title}</Popover.Title>
                {description && (
                  <Popover.Description className="mt-0.5 text-sm text-mut">{description}</Popover.Description>
                )}
              </div>
              <Popover.Close className={closeButton} aria-label="Fechar">
                <X className="size-5" />
              </Popover.Close>
            </div>
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
