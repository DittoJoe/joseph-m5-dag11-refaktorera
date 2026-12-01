import type { KassaRad, Order, Sokbar } from "./typer";

let number = 0;

export function nollstallKvittonummer(): void {
  number = 0;
}

export function beraknaOrder(r: KassaRad[], k: string): Order {
  let delsumma = 0;
  let moms = 0;
  let rabatt = 0;
  let rader2: { namn: string; summa: number }[] = [];
  for (let i = 0; i < r.length; i++) {
    let summa = r[i].pris * r[i].antal;
    if (r[i].antal >= 10) {
      summa = summa - summa * 0.05;
    }
    delsumma = delsumma + summa;
    if (r[i].kategori == "present") {
      moms = moms + summa * 0.25 / 1.25;
    } else {
      if (r[i].kategori == "bakverk") {
        moms = moms + summa * 0.12 / 1.12;
      } else {
        if (r[i].kategori == "lunch") {
          moms = moms + summa * 0.12 / 1.12;
        } else {
          if (r[i].kategori == "dryck") {
            moms = moms + summa * 0.12 / 1.12;
          } else {
            moms = moms + summa * 0.25 / 1.25;
          }
        }
      }
    }
    rader2.push({ namn: r[i].namn, summa: Math.round(summa * 100) / 100 });
  }
  if (k == "STUDENT") {
    rabatt = delsumma * 0.1;
  } else if (k == "VÄNNER") {
    if (delsumma >= 100) {
      rabatt = delsumma * 0.15;
    } else {
      rabatt = 0;
    }
  } else {
    rabatt = 0;
  }
  let ratt = moms - moms * (rabatt / delsumma);
  if (delsumma == 0) {
    ratt = 0;
  }
  let total = delsumma - rabatt;
  return {
    delsumma: Math.round(delsumma * 100) / 100,
    rabatt: Math.round(rabatt * 100) / 100,
    moms: Math.round(ratt * 100) / 100,
    total: Math.round(total * 100) / 100,
    rader: rader2,
  };
}

export function skapaKvitto(r: KassaRad[], k: string): string {
  number = number + 1;
  let order = beraknaOrder(r, k);
  let s = "KAFÉ KARDEMUMMA\n";
  s = s + "Kvitto nr " + (number < 10 ? "00" + number : number < 100 ? "0" + number : number) + "\n";
  s = s + "----------------\n";
  for (let i = 0; i < order.rader.length; i++) {
    let a = order.rader[i].summa.toFixed(2).replace(".", ",");
    s = s + order.rader[i].namn + ": " + a + " kr\n";
  }
  s = s + "----------------\n";
  s = s + "Delsumma: " + order.delsumma.toFixed(2).replace(".", ",") + " kr\n";
  if (order.rabatt > 0) {
    s = s + "Rabatt: -" + order.rabatt.toFixed(2).replace(".", ",") + " kr\n";
  }
  s = s + "Varav moms: " + order.moms.toFixed(2).replace(".", ",") + " kr\n";
  s = s + "Att betala: " + order.total.toFixed(2).replace(".", ",") + " kr";
  return s;
}

export function sokRatter<T extends Sokbar>(m: T[], q: string, f?: string | null): T[] {
  let res: T[] = [];
  let qq = q.trim().toLowerCase();
  for (let i = 0; i < m.length; i++) {
    let ok = true;
    if (qq != "") {
      if (m[i].namn.toLowerCase().indexOf(qq) == -1) {
        ok = false;
      }
    }
    if (f != undefined && f != "alla") {
      if (m[i].kategori != f) {
        ok = false;
      }
    }
    if (ok) {
      res.push(m[i]);
    }
  }
  for (let a = 0; a < res.length; a++) {
    for (let b = a + 1; b < res.length; b++) {
      if (res[a].namn.localeCompare(res[b].namn, "sv") > 0) {
        let tmp = res[a];
        res[a] = res[b];
        res[b] = tmp;
      }
    }
  }
  return res;
}
