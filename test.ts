// test.ts
import { WBSGenerator } from "./tmp/wbsGenerator";

const input = `
Frontend
- React
-- Testes UI
- Angular

Backend
- API REST
-- Auth
- Worker

Infraestrutura
- Servidores
- Banco de Dados
- Rede
`;

const generator = new WBSGenerator(input);
console.log(generator.generate());
