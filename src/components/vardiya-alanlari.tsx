import { Alan, Kisayol } from "@/components/ui";
import { netDakika, sureYaz, vardiyaDogrula } from "@/lib/mesai";

export type VardiyaDegerleri = {
  baslangic: string;
  bitis: string;
  mola: string;
};

/** Başlangıç, bitiş ve mola alanları; altında net süreyi gösterir. */
export function VardiyaAlanlari({
  degerler,
  degistir,
}: {
  degerler: VardiyaDegerleri;
  degistir: (yeni: VardiyaDegerleri) => void;
}) {
  const sonuc = vardiyaDogrula(degerler);

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Alan
          etiket="Başlangıç"
          name="baslangic"
          type="time"
          value={degerler.baslangic}
          onChange={(e) => degistir({ ...degerler, baslangic: e.target.value })}
        />
        <Alan
          etiket="Bitiş"
          name="bitis"
          type="time"
          value={degerler.bitis}
          onChange={(e) => degistir({ ...degerler, bitis: e.target.value })}
        />
      </div>
      <Alan
        etiket="Mola (dakika)"
        name="mola"
        type="number"
        inputMode="numeric"
        min={0}
        max={600}
        step={1}
        required={false}
        value={degerler.mola}
        onChange={(e) => degistir({ ...degerler, mola: e.target.value })}
      />
      <div
        className="-mt-2 flex gap-2"
        role="group"
        aria-label="Hazır mola süreleri"
      >
        {["0", "30", "45", "60"].map((dk) => (
          <Kisayol
            key={dk}
            secili={degerler.mola === dk}
            onClick={() => degistir({ ...degerler, mola: dk })}
          >
            {dk === "0" ? "Yok" : `${dk} dk`}
          </Kisayol>
        ))}
      </div>
      <p className="-mt-1 text-zinc-600 dark:text-zinc-400" aria-live="polite">
        {"vardiya" in sonuc ? (
          <>
            Net çalışma:{" "}
            <strong className="text-zinc-900 dark:text-zinc-100">
              {sureYaz(netDakika(sonuc.vardiya))}
            </strong>
            {sonuc.vardiya.endMinute <= sonuc.vardiya.startMinute &&
              " (ertesi güne taşıyor)"}
          </>
        ) : (
          " "
        )}
      </p>
    </>
  );
}
