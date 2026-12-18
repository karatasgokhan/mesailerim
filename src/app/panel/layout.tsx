import { AltMenu } from "./alt-menu";

export default function PanelDuzeni({ children }: LayoutProps<"/panel">) {
  return (
    <>
      <div className="flex flex-1 flex-col pb-24">{children}</div>
      <AltMenu />
    </>
  );
}
