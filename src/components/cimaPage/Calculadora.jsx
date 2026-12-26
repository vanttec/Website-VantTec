import React, { useState } from "react";
import { DateRangePicker } from "react-date-range";
import es from "date-fns/locale/es";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import "./Calculadora.css";

const Calculadora = () => {
  const [fechaInicial, setFechaInicial] = useState("");
  const [rangoDias, setRangoDias] = useState(5);
  const [cicloDias, setCicloDias] = useState(28);

  const computeRange = (f, r, c) => {
    let start = f ? new Date(`${f}T00:00`) : new Date();
    start = new Date(start.getTime() + c * 24 * 60 * 60 * 1000);
    // both ends are highlighted, so a 5 day period ends 4 days after it starts
    let end = new Date(start.getTime() + (r - 1) * 24 * 60 * 60 * 1000);
    return [{ startDate: start, endDate: end, key: "selection" }];
  };

  const [displayRange, setDisplayRange] = useState(() =>
    computeRange(fechaInicial, rangoDias, cicloDias)
  );

  const [mostrarCalendario, setMostrarCalendario] = useState(false);
  return (
    <section className="calculadora-container">
      <h2 className="titulo">Calculadora Menstrual C. I. M. A.</h2>

      <p className="descripcion">
        La menstruación llega normalmente una vez al mes (cada 28-30 días), pero
        para muchas mujeres no es una ciencia exacta. Con esta calculadora
        puedes estimar de forma aproximada la fecha de tu próximo periodo. Solo
        ingresa algunos datos de tu ciclo y obtén una predicción personalizada.
      </p>

      <div className="inputs-container grid grid-cols-1 md:grid-cols-3 gap-4">
  <div className="input-box">
    <label htmlFor="cima-fecha">¿Cuándo inició tu último <br />periodo?</label>
    <div className="input-wrapper">
      <input
        id="cima-fecha"
        type="date"
        value={fechaInicial}
        onChange={(e) => setFechaInicial(e.target.value)}
        className="input-fecha"
      />
    </div>
  </div>

  <div className="input-box">
  <label htmlFor="cima-periodo">¿Cuánto dura tu periodo <br />normalmente?</label>
  <div className="input-wrapper">
    <select
      id="cima-periodo"
      value={rangoDias}
      onChange={(e) => setRangoDias(Number(e.target.value))}
      className="input-numero"
    >
      {[...Array(10)].map((_, i) => (
        <option key={i + 1} value={i + 1}>
          {i + 1}
        </option>
      ))}
    </select>
  </div>
</div>

<div className="input-box">
  <label htmlFor="cima-ciclo">¿Cuánto dura tu ciclo?</label>
  <div className="input-wrapper">
    <select
      id="cima-ciclo"
      value={cicloDias}
      onChange={(e) => setCicloDias(Number(e.target.value))}
      className="input-numero"
    >
      {[...Array(40)].map((_, i) => (
        <option key={i + 10} value={i + 10}>
          {i + 10}
        </option>
      ))}
    </select>

  </div>
</div>

</div>


      <button
        className="boton-calcular"
        onClick={() => {
          setDisplayRange(computeRange(fechaInicial, rangoDias, cicloDias));
          if (!mostrarCalendario) setMostrarCalendario(true);
        }}
      >
        Calcula tu próximo periodo
      </button>

      {mostrarCalendario && (
        <div>
          <DateRangePicker
            editableDateInputs={false}
            moveRangeOnFirstSelection={false}
            ranges={displayRange}
            locale={es}
            staticRanges={[]}
            inputRanges={[]}
            color="#6D6875"
            onChange={(ranges) => {
              // update displayRange when user selects new range
              if (ranges.selection) setDisplayRange([ranges.selection]);
            }}
            showDateDisplay={false}
          />
          <div className="mt-2">
            <button
              className="boton-calcular w-full md:w-auto"
              onClick={() => setMostrarCalendario(false)}
              aria-label="Cerrar selector de fechas"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      <p className="nota">
        Nota: Esta estimación no sustituye la orientación médica profesional.
      </p>
    </section>
  );
};

export default Calculadora;
