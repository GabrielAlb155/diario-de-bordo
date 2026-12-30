const fs = require('fs');
const zlib = require('zlib');

function bloco(tipo, dados) {
  const corpo = Buffer.concat([Buffer.from(tipo), dados]);
  const tamanho = Buffer.alloc(4);
  const crc = Buffer.alloc(4);
  tamanho.writeUInt32BE(dados.length);
  crc.writeUInt32BE(zlib.crc32(corpo));
  return Buffer.concat([tamanho, corpo, crc]);
}

// Fundo azul com um caderno branco e três linhas
function cor(x, y) {
  const azul = [11, 79, 108];
  const branco = [255, 255, 255];
  const caderno = x > 0.25 && x < 0.75 && y > 0.18 && y < 0.82;
  const linha = x > 0.33 && x < 0.67 && [0.34, 0.49, 0.64].some((l) => Math.abs(y - l) < 0.025);
  return caderno && !linha ? branco : azul;
}

function gerar(lado) {
  const linhas = Buffer.alloc(lado * (lado * 3 + 1));
  let i = 0;
  for (let y = 0; y < lado; y++) {
    linhas[i++] = 0;
    for (let x = 0; x < lado; x++) {
      for (const valor of cor(x / lado, y / lado)) linhas[i++] = valor;
    }
  }

  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(lado, 0);
  cabecalho.writeUInt32BE(lado, 4);
  cabecalho[8] = 8;
  cabecalho[9] = 2;

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloco('IHDR', cabecalho),
    bloco('IDAT', zlib.deflateSync(linhas)),
    bloco('IEND', Buffer.alloc(0))
  ]);

  fs.writeFileSync(`icons/icon-${lado}.png`, png);
  console.log(`icons/icon-${lado}.png criado`);
}

fs.mkdirSync('icons', { recursive: true });
gerar(192);
gerar(512);