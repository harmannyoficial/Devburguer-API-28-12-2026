import "dotenv/config"; // precisa vir antes dos outros imports
import app from "./app.js"; /* app é o express que foi exportado do arquivo app.js */
import "./database/index.js"; /* importando o banco de dados para que ele seja carregado e inicializado quando a aplicação for iniciada */

const port = process.env.PORT;
app.listen(port, () =>
  console.log("server na porta 3001"),
); /* listem é responsalvel por roda a aplicação no terminal é essencial telo no código */
