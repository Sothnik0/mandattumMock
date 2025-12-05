import React, { useState, useEffect, useMemo } from 'react';

// Hook responsável pela ordenação
const useSortableData = (items, config = null) => {
  const [sortConfig, setSortConfig] = useState(config);

  const sortedItems = useMemo(() => {
    let sortableItems = [...items];

    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }

    return sortableItems;
  }, [items, sortConfig]);

  const requestSort = (key) => {
    let direction = "ascending";

    if (sortConfig && sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }

    setSortConfig({ key, direction });
  };

  return { items: sortedItems, requestSort, sortConfig };
};

const ResultadosBairro = () => {
  // ⬇️ MOCK: dados estáticos usados no lugar do backend
  const MOCK_DATA = [
    { bairro: "CENTRO", percentual: 12.4, votos: 1540 },
    { bairro: "SIQUEIRA CAMPOS", percentual: 9.7, votos: 1180 },
    { bairro: "13 DE JULHO", percentual: 5.1, votos: 640 },
    { bairro: "ATALAIA", percentual: 7.8, votos: 980 },
    { bairro: "SANTOS DUMONT", percentual: 10.2, votos: 1310 },
    { bairro: "INÁCIO BARBOSA", percentual: 4.9, votos: 590 },
    { bairro: "BUGIO", percentual: 11.0, votos: 1430 },
    { bairro: "JAPÃOZINHO", percentual: 8.3, votos: 1040 },
    { bairro: "FAROLÂNDIA", percentual: 6.5, votos: 800 }
  ];

  const [allBairros, setAllBairros] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // ⬇️ Carrega os dados simulando um fetch
    setAllBairros(MOCK_DATA);
  }, []);

  const filteredBairros = useMemo(
    () =>
      allBairros.filter((bairro) =>
        bairro.bairro.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [allBairros, searchTerm]
  );

  const { items: sortedBairros, requestSort, sortConfig } = useSortableData(
    filteredBairros,
    { key: "votos", direction: "descending" }
  );

  const getSortArrow = (name) => {
    if (!sortConfig || sortConfig.key !== name) return null;
    return sortConfig.direction === "ascending" ? " ▲" : " ▼";
  };

  return (
    <div className="resultados-bairro-container">
      <h3>Resultados por Bairro (Mock)</h3>

      <div className="search-bar-container">
        <input
          type="text"
          placeholder="Buscar Bairro..."
          className="search-bar"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-wrapper">
        <table className="results-table">
          <thead>
            <tr>
              <th onClick={() => requestSort("bairro")}>
                BAIRRO {getSortArrow("bairro")}
              </th>
              <th onClick={() => requestSort("percentual")}>
                PERCENTUAL {getSortArrow("percentual")}
              </th>
              <th onClick={() => requestSort("votos")}>
                VOTOS ABSOLUTOS {getSortArrow("votos")}
              </th>
            </tr>
          </thead>

          <tbody>
            {sortedBairros.map((bairro, index) => (
              <tr key={index}>
                <td>{bairro.bairro}</td>
                <td>{bairro.percentual}%</td>
                <td>{bairro.votos.toLocaleString("pt-BR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultadosBairro;