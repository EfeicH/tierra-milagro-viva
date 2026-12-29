declare module "page-flip" {
  export interface FlipSettings {
    width: number;
    height: number;
    size?: "fixed" | "stretch";
    startPage?: number;
    showCover?: boolean;
    usePortrait?: boolean;
    autoSize?: boolean;
    drawShadow?: boolean;
    maxShadowOpacity?: number;
    flippingTime?: number;
    mobileScrollSupport?: boolean;
    showPageCorners?: boolean;
    swipeDistance?: number;
  }
  export class PageFlip {
    constructor(host: HTMLElement, settings: FlipSettings);
    loadFromHTML(items: HTMLElement[]): void;
    on(event: "flip", handler: (e: { data: number }) => void): this;
    flipNext(corner?: "top" | "bottom"): void;
    flipPrev(corner?: "top" | "bottom"): void;
    flip(page: number, corner?: "top" | "bottom"): void;
    turnToPage(page: number): void;
    getRender(): { render: (timer: number) => void };
    destroy(): void;
  }
}
