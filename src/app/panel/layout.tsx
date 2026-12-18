import { AltMenu } from "./alt-menu";

export default function PanelDuzeni({ children }: LayoutProps<"/panel">) {
  return (
    <>
      <div className="flex flex-1 flex-col pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {children}
      </div>
      <AltMenu />
    </>
  );
}
