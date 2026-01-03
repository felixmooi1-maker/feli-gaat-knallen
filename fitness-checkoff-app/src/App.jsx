import React, { useEffect, useMemo, useState } from "react";

// Minimalistische check-off app met cartoon-achtige SVG-plaatjes.
// Alles lokaal. Opslag via localStorage.

const STORAGE_KEY = "fit_checkoff_v2"; // v2 i.v.m. trainingshistorie

function uid(programId, exerciseId) {
  return `${programId}::${exerciseId}`;
}

function nowIso() {
  return new Date().toISOString();
}

// -------------------------
// Cartoon icon set (SVG)
// -------------------------
function Icon({ type }) {
  const common = {
    width: 36,
    height: 36,
    viewBox: "0 0 64 64",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  };

  if (type === "dumbbell") {
    return (
      <svg {...common} aria-hidden="true">
        <rect x="10" y="24" width="10" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
        <rect x="44" y="24" width="10" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
        <rect x="20" y="28" width="24" height="8" rx="4" stroke="currentColor" strokeWidth="4" />
        <circle cx="16" cy="32" r="2" fill="currentColor" />
        <circle cx="48" cy="32" r="2" fill="currentColor" />
      </svg>
    );
  }

  // machine
  return (
    <svg {...common} aria-hidden="true">
      <rect x="10" y="10" width="12" height="44" rx="4" stroke="currentColor" strokeWidth="4" />
      <rect x="42" y="10" width="12" height="44" rx="4" stroke="currentColor" strokeWidth="4" />
      <path d="M22 18H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 46H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M26 22V42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M38 22V42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <rect x="26" y="28" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}

function MachinePic({ kind }) {
  // Simpele cartoon-plaatjes per machine/oefening. Zwart op wit, dikke lijnen.
  const common = {
    width: 56,
    height: 56,
    viewBox: "0 0 64 64",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
  };
  const S = ({ children }) => (
    <svg {...common} aria-hidden="true" className="text-neutral-100">
      {children}
    </svg>
  );

  switch (kind) {
    case "legPress":
      return (
        <S>
          <rect x="10" y="42" width="44" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M18 42L34 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="30" y="18" width="20" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="14" y="28" width="12" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "chestPress":
      return (
        <S>
          <rect x="10" y="12" width="12" height="40" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="42" y="12" width="12" height="40" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="24" y="30" width="16" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M22 24H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M22 46H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </S>
      );
    case "latPulldown":
      return (
        <S>
          <rect x="12" y="10" width="12" height="44" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M24 14H52" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 14V28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M42 28H58" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="34" y="38" width="18" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "seatedRow":
      return (
        <S>
          <rect x="10" y="44" width="44" height="8" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="14" y="28" width="18" height="12" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M32 30H54" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <circle cx="54" cy="30" r="3" fill="currentColor" />
          <path d="M36 38H54" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </S>
      );
    case "shoulderPress":
      return (
        <S>
          <rect x="14" y="34" width="20" height="14" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M24 34V18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 18H34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="38" y="14" width="12" height="40" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "legCurl":
      return (
        <S>
          <rect x="10" y="42" width="44" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
          <rect x="14" y="26" width="20" height="12" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M34 32H52" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="46" y="26" width="8" height="12" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "calfRaise":
      return (
        <S>
          <rect x="12" y="44" width="40" height="8" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M22 44V22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M42 44V22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 22H44" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </S>
      );
    case "cableCore":
      return (
        <S>
          <rect x="14" y="10" width="12" height="44" rx="4" stroke="currentColor" strokeWidth="4" />
          <path d="M26 16H52" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <circle cx="52" cy="16" r="3" fill="currentColor" />
          <path d="M48 20L40 34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="32" y="36" width="14" height="10" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    case "db":
      return (
        <S>
          <rect x="10" y="24" width="10" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
          <rect x="44" y="24" width="10" height="16" rx="3" stroke="currentColor" strokeWidth="4" />
          <rect x="20" y="28" width="24" height="8" rx="4" stroke="currentColor" strokeWidth="4" />
        </S>
      );
    default:
      return (
        <S>
          <rect x="12" y="12" width="40" height="40" rx="10" stroke="currentColor" strokeWidth="4" />
          <path d="M22 32H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </S>
      );
  }
}

function imageForExercise(programId, exerciseId) {
  // 1 afbeelding per machine (vierkant). Zet je bestanden in /public/illustrations/
  // Je kunt ze vervangen zonder code-aanpassing zolang de bestandsnaam gelijk blijft.
  const map = {
    "leg-press": "/illustrations/leg-press.webp",
    "hack-squat": "/illustrations/leg-press.webp",

    "chest-press": "/illustrations/chest-press.webp",
    "pec-deck": "/illustrations/chest-press.webp",

    "lat-pulldown": "/illustrations/lat-pulldown.webp",
    "assisted-pullup": "/illustrations/lat-pulldown.webp",

    "seated-row": "/illustrations/seated-row.webp",
    "cable-row-1arm": "/illustrations/seated-row.webp",

    "shoulder-press": "/illustrations/shoulder-press.webp",

    "leg-curl": "/illustrations/leg-curl.webp",
    "leg-extension": "/illustrations/leg-extension.webp",

    "calf-raise": "/illustrations/calf-raise.webp",

    "cable-crunch": "/illustrations/core-cable.webp",
    "cable-woodchop": "/illustrations/core-cable.webp",

    // dumbbells
    "db-goblet-squat": "/illustrations/dumbbell.webp",
    "db-romanian-deadlift": "/illustrations/dumbbell.webp",
    "db-bench-press": "/illustrations/dumbbell.webp",
    "db-row": "/illustrations/dumbbell.webp",
    "db-shoulder-press": "/illustrations/dumbbell.webp",
    "db-lunge": "/illustrations/dumbbell.webp",
    "db-curl": "/illustrations/dumbbell.webp",
    "db-triceps": "/illustrations/dumbbell.webp",
    "db-farmer-carry": "/illustrations/dumbbell.webp",
  };

  return map[exerciseId] || (programId === "dumbbells-only" ? "/illustrations/dumbbell.webp" : "/illustrations/machine.webp");
}

function Arrow({ d }) {
  return <path d={d} stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />;
}

function Person({ x = 18, y = 18, scale = 1 }) {
  // Simpel mannetje met pet + baard (cartoon-ish), geen gezichtsdetails.
  const s = (n) => n * scale;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* head */}
      <circle cx="10" cy="8" r="6" />
      {/* cap */}
      <path d="M4 8c2-4 10-4 12 0" />
      <path d="M2 10h8" />
      {/* beard */}
      <path d="M6 10c1 3 7 3 8 0" />
      {/* body */}
      <path d="M10 14v10" />
      {/* arms */}
      <path d="M10 18l-8 4" />
      <path d="M10 18l8 4" />
      {/* legs */}
      <path d="M10 24l-6 10" />
      <path d="M10 24l6 10" />
    </g>
  );
}

function IllustrationBase({ children, enlarged }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={"w-full rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-100 " + (enlarged ? "h-56" : "h-20")}
    >
      {children}
    </svg>
  );
}

function MachineIllustration({ exerciseId, enlarged }) {
  // Doel: herkenbaar apparaat per oefening. Cartoon, dik lijnwerk.
  switch (exerciseId) {
    case "leg-press":
    case "hack-squat":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="6" y="46" width="52" height="10" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M14 46L32 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="30" y="18" width="22" height="12" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="12" y="30" width="14" height="10" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <Person x={18} y={18} scale={0.9} />
        </IllustrationBase>
      );

    case "chest-press":
    case "pec-deck":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="10" y="10" width="12" height="46" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="42" y="10" width="12" height="46" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="24" y="34" width="16" height="10" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M20 26h24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 48h24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <Person x={18} y={22} scale={0.85} />
        </IllustrationBase>
      );

    case "lat-pulldown":
    case "assisted-pullup":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="10" y="10" width="12" height="46" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M22 14h34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M54 14v18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M44 32h20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="30" y="40" width="18" height="12" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <Person x={22} y={26} scale={0.8} />
        </IllustrationBase>
      );

    case "seated-row":
    case "cable-row-1arm":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="8" y="46" width="48" height="10" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="12" y="30" width="22" height="12" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M34 32h22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <circle cx="56" cy="32" r="3" fill="currentColor" />
          <path d="M38 40h18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <Person x={16} y={26} scale={0.8} />
        </IllustrationBase>
      );

    case "shoulder-press":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="14" y="38" width="24" height="16" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M26 38V18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 18h24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="44" y="12" width="10" height="44" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <Person x={18} y={22} scale={0.8} />
        </IllustrationBase>
      );

    case "leg-extension":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="8" y="46" width="48" height="10" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="12" y="28" width="22" height="14" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="40" y="34" width="16" height="8" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M34 36h6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <Person x={16} y={26} scale={0.8} />
        </IllustrationBase>
      );

    case "leg-curl":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="8" y="46" width="48" height="10" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="12" y="28" width="22" height="14" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="44" y="28" width="12" height="14" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M34 36h10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <Person x={16} y={26} scale={0.8} />
        </IllustrationBase>
      );

    case "calf-raise":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="10" y="48" width="44" height="8" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M20 48V20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M44 48V20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 20h30" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <Person x={22} y={20} scale={0.8} />
        </IllustrationBase>
      );

    case "cable-crunch":
    case "cable-woodchop":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="10" y="10" width="12" height="46" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M22 14h34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <circle cx="56" cy="14" r="3" fill="currentColor" />
          <path d="M52 18L40 36" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="32" y="40" width="18" height="12" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <Person x={24} y={26} scale={0.8} />
        </IllustrationBase>
      );

    default:
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="12" y="12" width="40" height="40" rx="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M22 32H42" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </IllustrationBase>
      );
  }
}

function DumbbellIllustration({ exerciseId, enlarged }) {
  // Pijlen geven bewegingsrichting aan.
  // Herkenning: houding + dumbbells + pijlen.
  switch (exerciseId) {
    case "db-goblet-squat":
      return (
        <IllustrationBase enlarged={enlarged}>
          <Person x={20} y={18} scale={1.0} />
          <rect x="26" y="18" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M48 14v16" />
          <Arrow d="M44 26l4 4 4-4" />
          <Arrow d="M48 50V34" />
          <Arrow d="M44 38l4-4 4 4" />
        </IllustrationBase>
      );

    case "db-romanian-deadlift":
      return (
        <IllustrationBase enlarged={enlarged}>
          <Person x={18} y={14} scale={1.0} />
          <rect x="10" y="40" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="42" y="40" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M50 18v16" />
          <Arrow d="M46 30l4 4 4-4" />
          <Arrow d="M50 46V34" />
          <Arrow d="M46 38l4-4 4 4" />
        </IllustrationBase>
      );

    case "db-bench-press":
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="12" y="40" width="40" height="8" rx="4" stroke="currentColor" strokeWidth="4" fill="none" />
          <Person x={18} y={22} scale={0.9} />
          <rect x="14" y="18" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="40" y="18" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M32 10v14" />
          <Arrow d="M28 22l4 4 4-4" />
          <Arrow d="M32 38V24" />
          <Arrow d="M28 28l4-4 4 4" />
        </IllustrationBase>
      );

    case "db-row":
      return (
        <IllustrationBase enlarged={enlarged}>
          <Person x={16} y={14} scale={1.0} />
          <rect x="40" y="36" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M54 22H40" />
          <Arrow d="M44 18l-4 4 4 4" />
          <Arrow d="M40 22H54" />
          <Arrow d="M50 26l4-4-4-4" />
        </IllustrationBase>
      );

    case "db-shoulder-press":
      return (
        <IllustrationBase enlarged={enlarged}>
          <Person x={20} y={18} scale={1.0} />
          <rect x="10" y="20" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="44" y="20" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M18 10v10" />
          <Arrow d="M14 18l4 4 4-4" />
          <Arrow d="M46 10v10" />
          <Arrow d="M42 18l4 4 4-4" />
        </IllustrationBase>
      );

    case "db-lunge":
      return (
        <IllustrationBase enlarged={enlarged}>
          <Person x={18} y={16} scale={1.0} />
          <rect x="10" y="30" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="44" y="30" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M32 14v16" />
          <Arrow d="M28 26l4 4 4-4" />
          <Arrow d="M32 50V34" />
          <Arrow d="M28 38l4-4 4 4" />
        </IllustrationBase>
      );

    case "db-curl":
      return (
        <IllustrationBase enlarged={enlarged}>
          <Person x={20} y={18} scale={1.0} />
          <rect x="44" y="30" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M54 20c-6 0-10 4-10 10" />
          <Arrow d="M44 30l0-6 6 0" />
        </IllustrationBase>
      );

    case "db-triceps":
      return (
        <IllustrationBase enlarged={enlarged}>
          <Person x={20} y={18} scale={1.0} />
          <rect x="28" y="6" width="8" height="10" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M32 18v16" />
          <Arrow d="M28 30l4 4 4-4" />
          <Arrow d="M32 46V34" />
          <Arrow d="M28 38l4-4 4 4" />
        </IllustrationBase>
      );

    case "db-farmer-carry":
      return (
        <IllustrationBase enlarged={enlarged}>
          <Person x={20} y={18} scale={1.0} />
          <rect x="10" y="34" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <rect x="44" y="34" width="10" height="8" rx="3" stroke="currentColor" strokeWidth="4" fill="none" />
          <Arrow d="M10 52H54" />
          <Arrow d="M48 48l6 4-6 4" />
        </IllustrationBase>
      );

    default:
      return (
        <IllustrationBase enlarged={enlarged}>
          <rect x="12" y="12" width="40" height="40" rx="10" stroke="currentColor" strokeWidth="4" fill="none" />
        </IllustrationBase>
      );
  }
}

function ExerciseImage({ programId, exerciseId, enlarged, onToggle }) {
  const isDb = programId === "dumbbells-only" || exerciseId.startsWith("db-");
  return (
    <button
      onClick={onToggle}
      className={"rounded-2xl border border-neutral-800 bg-neutral-900 p-2 text-left hover:border-neutral-600 " + (enlarged ? "w-full" : "w-full")}
      title="Tik om groter te maken"
    >
      {isDb ? (
        <DumbbellIllustration exerciseId={exerciseId} enlarged={enlarged} />
      ) : (
        <MachineIllustration exerciseId={exerciseId} enlarged={enlarged} />
      )}
    </button>
  );
}

function picForExercise(programId, exerciseId) {
  // Grofweg genoeg voor herkenning. Alles cartoon-achtig.
  const map = {
    "leg-press": "legPress",
    "hack-squat": "legPress",
    "chest-press": "chestPress",
    "pec-deck": "chestPress",
    "lat-pulldown": "latPulldown",
    "assisted-pullup": "latPulldown",
    "seated-row": "seatedRow",
    "cable-row-1arm": "seatedRow",
    "shoulder-press": "shoulderPress",
    "leg-curl": "legCurl",
    "leg-extension": "legCurl",
    "calf-raise": "calfRaise",
    "cable-crunch": "cableCore",
    "cable-woodchop": "cableCore",

    // dumbbells
    "db-goblet-squat": "db",
    "db-romanian-deadlift": "db",
    "db-bench-press": "db",
    "db-row": "db",
    "db-shoulder-press": "db",
    "db-lunge": "db",
    "db-curl": "db",
    "db-triceps": "db",
    "db-farmer-carry": "db",
  };

  return map[exerciseId] || (programId === "dumbbells-only" ? "db" : "machine");
}

function Chip({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-neutral-700 px-2 py-0.5 text-xs text-neutral-200">
      {children}
    </span>
  );
}

function SectionTitle({ children }) {
  return <div className="text-sm font-semibold text-neutral-100">{children}</div>;
}

const PROGRAMS = [
  {
    id: "machines-1",
    name: "Schema 1 (laag)",
    intensity: "Laag",
    equipment: "machines",
    goal: "Techniek, rustig volume.",
    exercises: [
      { id: "leg-press", name: "Leg press", muscles: ["Quadriceps", "Hamstrings", "Glutes"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "chest-press", name: "Chest press machine", muscles: ["Borst", "Triceps", "Schouders"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "lat-pulldown", name: "Lat pulldown", muscles: ["Rug (lats)", "Biceps", "Achterste schouder"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "seated-row", name: "Seated row", muscles: ["Rug (midden)", "Biceps", "Rhomboids"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "shoulder-press", name: "Shoulder press machine", muscles: ["Schouders", "Triceps"], sets: 2, reps: "10–12", rest: "60–90 sec" },
      { id: "leg-curl", name: "Seated leg curl", muscles: ["Hamstrings"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "calf-raise", name: "Calf raise machine", muscles: ["Kuiten"], sets: 2, reps: "12–15", rest: "45–60 sec" },
      { id: "cable-crunch", name: "Cable crunch", muscles: ["Buik (rectus)", "Core"], sets: 2, reps: "12–15", rest: "45–60 sec" },
    ],
  },
  {
    id: "machines-2",
    name: "Schema 2 (middel)",
    intensity: "Middel",
    equipment: "machines",
    goal: "Meer volume en iets zwaarder.",
    exercises: [
      { id: "hack-squat", name: "Hack squat / squat machine", muscles: ["Quadriceps", "Glutes", "Core"], sets: 4, reps: "8–10", rest: "90 sec" },
      { id: "chest-press", name: "Chest press machine", muscles: ["Borst", "Triceps", "Schouders"], sets: 4, reps: "8–10", rest: "90 sec" },
      { id: "lat-pulldown", name: "Lat pulldown", muscles: ["Rug (lats)", "Biceps", "Achterste schouder"], sets: 4, reps: "8–10", rest: "90 sec" },
      { id: "leg-extension", name: "Leg extension", muscles: ["Quadriceps"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "seated-row", name: "Seated row", muscles: ["Rug (midden)", "Biceps", "Rhomboids"], sets: 3, reps: "10–12", rest: "60–90 sec" },
      { id: "pec-deck", name: "Pec deck / fly machine", muscles: ["Borst", "Voorste schouder"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "hip-abduction", name: "Hip abduction machine", muscles: ["Glutes (medius)", "Heup"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "back-extension", name: "Back extension machine", muscles: ["Onderrug", "Glutes", "Hamstrings"], sets: 2, reps: "10–12", rest: "60–90 sec" },
      { id: "plank", name: "Plank (mat)", muscles: ["Core", "Schouders"], sets: 2, reps: "30–45 sec", rest: "45–60 sec" },
    ],
  },
  {
    id: "machines-3",
    name: "Schema 3 (hoog)",
    intensity: "Hoog",
    equipment: "machines",
    goal: "Zwaarder, strakkere rust, hogere prikkel.",
    exercises: [
      { id: "leg-press", name: "Leg press (zwaar)", muscles: ["Quadriceps", "Hamstrings", "Glutes"], sets: 5, reps: "6–8", rest: "120 sec" },
      { id: "chest-press", name: "Chest press (zwaar)", muscles: ["Borst", "Triceps", "Schouders"], sets: 5, reps: "6–8", rest: "120 sec" },
      { id: "assisted-pullup", name: "Assisted pull-up machine", muscles: ["Rug (lats)", "Biceps", "Core"], sets: 4, reps: "6–8", rest: "120 sec" },
      { id: "seated-row", name: "Seated row (zwaar)", muscles: ["Rug (midden)", "Biceps", "Rhomboids"], sets: 4, reps: "8–10", rest: "90–120 sec" },
      { id: "shoulder-press", name: "Shoulder press machine", muscles: ["Schouders", "Triceps"], sets: 3, reps: "8–10", rest: "90 sec" },
      { id: "leg-curl", name: "Seated leg curl", muscles: ["Hamstrings"], sets: 3, reps: "10–12", rest: "75–90 sec" },
      { id: "cable-row-1arm", name: "1-arm cable row", muscles: ["Rug", "Biceps", "Core"], sets: 3, reps: "10 per kant", rest: "60–90 sec" },
      { id: "cable-woodchop", name: "Cable woodchop", muscles: ["Core", "Obliques"], sets: 3, reps: "10–12 per kant", rest: "60 sec" },
    ],
  },
  {
    id: "dumbbells-only",
    name: "Extra schema (dumbbells)",
    intensity: "Variabel",
    equipment: "dumbbell",
    goal: "Volledig lichaam, alleen dumbbells.",
    exercises: [
      { id: "db-goblet-squat", name: "Goblet squat", muscles: ["Quadriceps", "Glutes", "Core"], sets: 4, reps: "10–12", rest: "90 sec" },
      { id: "db-romanian-deadlift", name: "Romanian deadlift", muscles: ["Hamstrings", "Glutes", "Onderrug"], sets: 4, reps: "8–10", rest: "90–120 sec" },
      { id: "db-bench-press", name: "Dumbbell bench press", muscles: ["Borst", "Triceps", "Schouders"], sets: 4, reps: "8–12", rest: "90 sec" },
      { id: "db-row", name: "1-arm dumbbell row", muscles: ["Rug (lats)", "Biceps", "Core"], sets: 3, reps: "10–12 per kant", rest: "75–90 sec" },
      { id: "db-shoulder-press", name: "Dumbbell shoulder press", muscles: ["Schouders", "Triceps"], sets: 3, reps: "8–12", rest: "75–90 sec" },
      { id: "db-lunge", name: "Walking lunge", muscles: ["Quadriceps", "Glutes", "Hamstrings"], sets: 3, reps: "10 per been", rest: "75–90 sec" },
      { id: "db-curl", name: "Biceps curl", muscles: ["Biceps"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "db-triceps", name: "Overhead triceps extension", muscles: ["Triceps"], sets: 2, reps: "12–15", rest: "60 sec" },
      { id: "db-farmer-carry", name: "Farmer carry", muscles: ["Grip", "Core", "Traps"], sets: 2, reps: "30–45 sec", rest: "60–90 sec" },
    ],
  },
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { checks: {}, notes: {}, sessions: [] };
    const parsed = JSON.parse(raw);
    return {
      checks: parsed.checks || {},
      notes: parsed.notes || {},
      sessions: parsed.sessions || [],
    };
  } catch {
    return { checks: {}, notes: {}, sessions: [] };
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function percentDone(program, checks) {
  const total = program.exercises.length;
  const done = program.exercises.filter((ex) => checks[uid(program.id, ex.id)]).length;
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

function safeDateLabel(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

export default function App() {
  const [activeProgramId, setActiveProgramId] = useState(PROGRAMS[0].id);
  const [checks, setChecks] = useState({});
  const [notes, setNotes] = useState({});
  const [sessions, setSessions] = useState([]); // trainingshistorie
  const [activeTab, setActiveTab] = useState("train"); // train | history
  const [activeSession, setActiveSession] = useState(null); // {id, programId, startedAt}
  const [historyOpenId, setHistoryOpenId] = useState(null);
  const [imgOpenId, setImgOpenId] = useState(null);

  useEffect(() => {
    const s = loadState();
    setChecks(s.checks);
    setNotes(s.notes);
    setSessions(s.sessions);
  }, []);

  useEffect(() => {
    saveState({ checks, notes, sessions });
  }, [checks, notes, sessions]);

  const activeProgram = useMemo(
    () => PROGRAMS.find((p) => p.id === activeProgramId) || PROGRAMS[0],
    [activeProgramId]
  );

  const progress = useMemo(() => percentDone(activeProgram, checks), [activeProgram, checks]);

  function toggle(programId, exerciseId) {
    const k = uid(programId, exerciseId);
    setChecks((prev) => ({ ...prev, [k]: !prev[k] }));
  }

  function resetProgram(programId) {
    const program = PROGRAMS.find((p) => p.id === programId);
    if (!program) return;

    setChecks((prev) => {
      const next = { ...prev };
      for (const ex of program.exercises) delete next[uid(programId, ex.id)];
      return next;
    });

    setNotes((prev) => {
      const next = { ...prev };
      for (const ex of program.exercises) delete next[uid(programId, ex.id)];
      return next;
    });
  }

  function startSession() {
    // startmoment vastleggen (optioneel). Vinkjes blijven per schema werken zoals eerst.
    const id = `s_${Math.random().toString(16).slice(2)}_${Date.now()}`;
    setActiveSession({ id, programId: activeProgramId, startedAt: nowIso() });
  }

  function finishSession() {
    if (!activeSession) return;

    const program = PROGRAMS.find((p) => p.id === activeSession.programId);
    if (!program) return;

    const completedAt = nowIso();
    const exerciseRows = program.exercises.map((ex) => {
      const key = uid(program.id, ex.id);
      return {
        id: ex.id,
        name: ex.name,
        muscles: ex.muscles,
        sets: ex.sets,
        reps: ex.reps,
        rest: ex.rest,
        done: !!checks[key],
        note: notes[key] || "",
      };
    });

    const allDone = exerciseRows.every((r) => r.done);
    if (!allDone) return;

    const record = {
      id: activeSession.id,
      programId: program.id,
      programName: program.name,
      startedAt: activeSession.startedAt,
      completedAt,
      exercises: exerciseRows,
    };

    setSessions((prev) => [record, ...prev].slice(0, 200)); // simpele limiet
    setActiveSession(null);
  }

  function deleteSession(id) {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (historyOpenId === id) setHistoryOpenId(null);
  }

  const canFinish = activeSession && activeSession.programId === activeProgramId && progress.done === progress.total;

  return (
    <div className="min-h-screen bg-black text-neutral-100">
      <div className="mx-auto max-w-3xl px-4 py-6 relative">
        <div data-bg-accessories className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-10 -left-10 h-48 w-48 rounded-full bg-neutral-800 opacity-30" />
          <div className="absolute top-24 -right-16 h-56 w-56 rounded-full bg-neutral-800 opacity-25" />
          <div className="absolute bottom-10 -left-20 h-64 w-64 rounded-full bg-neutral-800 opacity-20" />

          <div className="absolute top-6 right-8 opacity-10">
            {/* pizza */}
            <svg width="120" height="120" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-neutral-200">
              <path d="M10 14l22 40 22-40c-14-6-30-6-44 0z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
              <circle cx="26" cy="30" r="3" fill="currentColor"/>
              <circle cx="36" cy="38" r="3" fill="currentColor"/>
              <circle cx="34" cy="26" r="3" fill="currentColor"/>
            </svg>
          </div>

          <div className="absolute bottom-8 right-10 opacity-10 rotate-6">
            {/* controller */}
            <svg width="150" height="150" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-neutral-200">
              <path d="M18 40c-6 0-10-6-10-12 0-8 6-14 14-14h20c8 0 14 6 14 14 0 6-4 12-10 12-4 0-6-2-8-4l-6-6-6 6c-2 2-4 4-8 4z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
              <path d="M20 26h10" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
              <path d="M25 21v10" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
              <circle cx="44" cy="24" r="2.5" fill="currentColor"/>
              <circle cx="50" cy="28" r="2.5" fill="currentColor"/>
            </svg>
          </div>

          <div className="absolute top-40 left-6 opacity-10 -rotate-12">
            {/* burger */}
            <svg width="140" height="140" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-neutral-200">
              <path d="M14 28c0-10 8-18 18-18s18 8 18 18" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
              <path d="M12 30h40" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
              <path d="M14 36h36" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
              <path d="M12 44c0 4 4 8 8 8h24c4 0 8-4 8-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            </svg>
          </div>

          <div className="absolute bottom-24 left-14 opacity-10 rotate-12">
            {/* bass guitar */}
            <svg width="160" height="160" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-neutral-200">
              <path d="M44 10l10-2" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
              <path d="M42 12l2 34c0 6-4 10-10 10-4 0-8-2-10-5-2-4-1-9 3-12 4-3 10-3 14 0" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M44 16l10-2" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
              <path d="M44 22l10-2" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            </svg>
          </div>
        </div>
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xl font-semibold">Training check-off</div>
            <div className="mt-1 text-sm text-neutral-400">
              Vink per oefening af. Sla afgeronde trainingen op in je historie.
            </div>
          </div>
          <div className="flex items-center gap-2 text-neutral-100">
            <div className="rounded-2xl border border-neutral-800 p-2 shadow-sm">
              <Icon type={activeProgram.equipment === "dumbbell" ? "dumbbell" : "machine"} />
            </div>
          </div>
        </header>

        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setActiveTab("train")}
            className={
              "rounded-xl border px-3 py-2 text-sm shadow-sm " +
              (activeTab === "train" ? "border-neutral-100" : "border-neutral-800 hover:border-neutral-600")
            }
          >
            Train
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={
              "rounded-xl border px-3 py-2 text-sm shadow-sm " +
              (activeTab === "history" ? "border-neutral-100" : "border-neutral-800 hover:border-neutral-600")
            }
          >
            Historie
          </button>

          <div className="ml-auto flex gap-2">
            {!activeSession ? (
              <button
                onClick={startSession}
                className="rounded-xl border border-neutral-800 px-3 py-2 text-sm hover:border-neutral-600"
              >
                Start training
              </button>
            ) : (
              <button
                onClick={() => setActiveSession(null)}
                className="rounded-xl border border-neutral-800 px-3 py-2 text-sm hover:border-neutral-600"
              >
                Stop
              </button>
            )}

            <button
              onClick={finishSession}
              disabled={!canFinish}
              className={
                "rounded-xl border px-3 py-2 text-sm " +
                (canFinish
                  ? "border-neutral-100 bg-neutral-100 text-black"
                  : "border-neutral-800 text-neutral-400")
              }
              title={canFinish ? "Sla deze training op" : "Vink eerst alles af"}
            >
              Opslaan
            </button>
          </div>
        </div>

        {activeTab === "train" ? (
          <>
            <div className="mt-6 grid gap-3">
              <SectionTitle>Schema</SectionTitle>
              <div className="flex flex-wrap gap-2">
                {PROGRAMS.map((p) => {
                  const pProg = percentDone(p, checks);
                  const active = p.id === activeProgramId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setActiveProgramId(p.id)}
                      className={
                        "rounded-2xl border bg-neutral-950 px-3 py-2 text-left shadow-sm transition " +
                        (active ? "border-neutral-100" : "border-neutral-800 hover:border-neutral-600")
                      }
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold">{p.name}</div>
                          <div className="mt-0.5 flex flex-wrap gap-1">
                            <Chip>{p.intensity}</Chip>
                            <Chip>{p.equipment === "dumbbell" ? "Dumbbells" : "Machines"}</Chip>
                          </div>
                        </div>
                        <div className="text-xs text-neutral-400">{pProg.pct}%</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 rounded-2xl border border-neutral-800 bg-neutral-950 p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{activeProgram.name}</div>
                    <div className="mt-1 text-sm text-neutral-400">{activeProgram.goal}</div>
                    {activeSession && activeSession.programId === activeProgramId ? (
                      <div className="mt-2 text-xs text-neutral-400">
                        Training gestart: {safeDateLabel(activeSession.startedAt)}
                      </div>
                    ) : null}
                  </div>
                  <button
                    onClick={() => resetProgram(activeProgram.id)}
                    className="rounded-xl border border-neutral-800 px-3 py-2 text-sm hover:border-neutral-600"
                  >
                    Reset
                  </button>
                </div>

                <div className="mt-3">
                  <div className="h-2 w-full rounded-full bg-neutral-800">
                    <div className="h-2 rounded-full bg-neutral-100" style={{ width: `${progress.pct}%` }} />
                  </div>
                  <div className="mt-2 text-xs text-neutral-400">
                    {progress.done} van {progress.total} oefeningen afgerond
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <SectionTitle>Oefeningen</SectionTitle>

              <div className="grid gap-2">
                {activeProgram.exercises.map((ex) => {
                  const checked = !!checks[uid(activeProgram.id, ex.id)];
                  const k = uid(activeProgram.id, ex.id);
                  return (
                    <div
                      key={ex.id}
                      className={
                        "rounded-2xl border bg-neutral-950 p-4 shadow-sm " +
                        (checked ? "border-neutral-100" : "border-neutral-800")
                      }
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="text-sm font-semibold">{ex.name}</div>
                            <Chip>
                              {ex.sets} sets · {ex.reps}
                            </Chip>
                            <Chip>Rust: {ex.rest}</Chip>
                          </div>

                          <div className="mt-2 flex flex-wrap gap-1">
                            {ex.muscles.map((m) => (
                              <Chip key={m}>{m}</Chip>
                            ))}
                          </div>

                          <div className="mt-3">
                            <input
                              value={notes[k] || ""}
                              onChange={(e) => setNotes((p) => ({ ...p, [k]: e.target.value }))}
                              placeholder="Notitie (gewicht, gevoel, etc.)"
                              className="w-full rounded-xl border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-400"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <div className="w-28">
                            <ExerciseImage programId={activeProgram.id} exerciseId={ex.id} enlarged={imgOpenId === k} onToggle={() => setImgOpenId((prev) => (prev === k ? null : k))} />
                          </div>

                          <button
                            onClick={() => toggle(activeProgram.id, ex.id)}
                            className={
                              "shrink-0 rounded-xl border px-3 py-2 text-sm transition " +
                              (checked
                                ? "border-neutral-100 bg-neutral-100 text-black"
                                : "border-neutral-800 hover:border-neutral-600")
                            }
                          >
                            {checked ? "Afgevinkt" : "Vink af"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl border border-neutral-800 p-4 text-sm text-neutral-200 shadow-sm">
                <div className="font-semibold text-neutral-100">Opslaan</div>
                <div className="mt-1 grid gap-1">
                  <div>1) Tik op Start training (optioneel)</div>
                  <div>2) Vink alles af</div>
                  <div>3) Tik op Opslaan (verschijnt in Historie)</div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="mt-6 grid gap-3">
              <SectionTitle>Historie</SectionTitle>

              {sessions.length === 0 ? (
                <div className="rounded-2xl border border-neutral-800 p-4 text-sm text-neutral-400 shadow-sm">
                  Nog geen opgeslagen trainingen.
                </div>
              ) : (
                <div className="grid gap-2">
                  {sessions.map((s) => {
                    const open = historyOpenId === s.id;
                    return (
                      <div key={s.id} className="rounded-2xl border border-neutral-800 bg-neutral-950 p-4 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold">{s.programName}</div>
                            <div className="mt-1 text-xs text-neutral-400">
                              Start: {safeDateLabel(s.startedAt)} · Klaar: {safeDateLabel(s.completedAt)}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setHistoryOpenId(open ? null : s.id)}
                              className="rounded-xl border border-neutral-800 px-3 py-2 text-sm hover:border-neutral-600"
                            >
                              {open ? "Sluit" : "Bekijk"}
                            </button>
                            <button
                              onClick={() => deleteSession(s.id)}
                              className="rounded-xl border border-neutral-800 px-3 py-2 text-sm hover:border-neutral-600"
                            >
                              Verwijder
                            </button>
                          </div>
                        </div>

                        {open ? (
                          <div className="mt-4 grid gap-2">
                            {s.exercises.map((ex) => (
                              <div key={ex.id} className="rounded-xl border border-neutral-800 p-3">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold">{ex.name}</div>
                                    <div className="mt-1 flex flex-wrap gap-1">
                                      <Chip>
                                        {ex.sets} sets · {ex.reps}
                                      </Chip>
                                      <Chip>Rust: {ex.rest}</Chip>
                                      {ex.muscles.map((m) => (
                                        <Chip key={m}>{m}</Chip>
                                      ))}
                                    </div>
                                    {ex.note ? (
                                      <div className="mt-2 text-sm text-neutral-200">
                                        Notitie: {ex.note}
                                      </div>
                                    ) : null}
                                  </div>
                                  <div className={"text-sm " + (ex.done ? "text-neutral-100" : "text-neutral-400")}>
                                    {ex.done ? "Af" : "Niet af"}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
