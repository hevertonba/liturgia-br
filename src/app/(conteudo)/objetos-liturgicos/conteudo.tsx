import { Indice } from "@/components/editorial/Indice";

// Conteúdo convertido de liturgia-br.blogspot.com/p/objetos-liturgicos.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <Indice grupos={[{"titulo":"Vasos Sagrados","itens":[{"href":"#vasos-sagrados","rotulo":"Cálice e Patena"},{"href":"#vasos-reserva","rotulo":"Cibório e Ostensório"}]},{"titulo":"Alfaias (Panos)","itens":[{"href":"#alfaias","rotulo":"Corporal e Sanguíneo"},{"href":"#alfaias-menores","rotulo":"Pala e Manustérgio"}]},{"titulo":"Serviço do Altar","itens":[{"href":"#vasilhames","rotulo":"Galhetas e Lavabo"},{"href":"#sinais","rotulo":"Sinos e Aspersório"}]},{"titulo":"Procissão","itens":[{"href":"#procissao","rotulo":"Turíbulo e Cruz"}]}]} />
      <div className="ed-corpo">
        <header className="ed-abertura">
          <h1>Objetos Litúrgicos</h1>
          <div className="ed-latim"></div>
          <p>ENCICLOPÉDIA DOS OBJETOS E VASOS SAGRADOS</p>
        </header>
        <section>
          <p>Os objetos utilizados no culto divino não são meros utensílios práticos, mas sinais visíveis das realidades celestes. A Igreja distingue entre os <strong>Vasos Sagrados</strong> (que tocam diretamente o Corpo e o Sangue de Cristo) e os outros utensílios litúrgicos.</p>
          <blockquote>“Os vasos sagrados, que recebem o Corpo e o Sangue do Senhor, devem ser tratados com todo o respeito e honra.” (Instrução Geral do Missal Romano, 327)</blockquote>
        </section>
        <section id="vasos-sagrados">
          <h2>I. Vasa Sacra (Vasos Sagrados)</h2>
          <p>São os objetos mais nobres da liturgia. Devem ser feitos de material inquebrável, não poroso e nobre (geralmente metal dourado no interior).</p>
          <div className="grid-objetos">
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://paramentosliturgicos.cdn.magazord.com.br/img/2025/05/produto/7484/816-3pa.png?ims=fit-in/400x400/filters:fill(white)" alt="Cálice" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Vaso Principal</span>
                <h3 className="obj-nome">O Cálice</h3>
                <span className="obj-latim">Calix</span>
                <div className="obj-desc">A taça que recebe o vinho e a água para serem consagrados no Sangue de Cristo. O interior (copa) deve ser obrigatoriamente dourado, pois tocará o Sangue Real.</div>
                <div className="nota-liturgica"><strong>Simbolismo:</strong> Representa o Santo Graal da Última Ceia e o “Cálice da Paixão” que Jesus aceitou no Getsêmani.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://livrariavozes.vtexassets.com/arquivos/ids/184225/4035_P_9001101550_1.jpg?v=637999920259130000" alt="Patena" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Vaso Principal</span>
                <h3 className="obj-nome">A Patena</h3>
                <span className="obj-latim">Patena</span>
                <div className="obj-desc">Prato raso e circular, dourado ou prateado, onde repousa a Hóstia Magna (do sacerdote). Deve ser côncava para evitar a queda de partículas.</div>
                <div className="nota-liturgica"><strong>Nota:</strong> Nunca deve ser deixada fora do corporal quando contiver o Corpo de Cristo.</div>
              </div>
            </div>
            <div id="vasos-reserva"></div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNph6Z4sRLhb83a-FAR5mBiXgMM2mJX9B7mw&s" alt="Âmbula" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Reserva Eucarística</span>
                <h3 className="obj-nome">Âmbula (Cibório)</h3>
                <span className="obj-latim">Ciborium / Pyxis</span>
                <div className="obj-desc">Cálice com tampa, usado para guardar as hóstias consagradas no Sacrário e para a distribuição da comunhão aos fiéis.</div>
                <div className="nota-liturgica"><strong>Uso:</strong> Deve ser coberto com um véu umeral branco quando transportado fora da Missa.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQX0UaxqzP-oe7pazJV_nLqbmHv8m4ckoU8ww&s" alt="Ostensório" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Adoração</span>
                <h3 className="obj-nome">Ostensório</h3>
                <span className="obj-latim">Ostensorium / Custodia</span>
                <div className="obj-desc">Objeto solene com raios, destinado a expor a Hóstia Consagrada para adoração pública. No centro há uma virula de vidro onde a hóstia é encaixada.</div>
                <div className="nota-liturgica"><strong>Simbolismo:</strong> Os raios representam que Cristo é o Sol da Justiça que ilumina o mundo.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="/img/objetos-liturgicos/9ce1a97bcd81.jpg" alt="Luneta" loading="lazy" decoding="async" /></div>
              <div className="obj-info">
                <span className="obj-cat">Peça Menor</span>
                <h3 className="obj-nome">Luneta</h3>
                <span className="obj-latim">Lunula</span>
                <div className="obj-desc">Peça móvel em forma de meia-lua (daí o nome), feita de metal dourado e vidro, que segura a Hóstia dentro do Ostensório.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://images.tcdn.com.br/img/img_prod/280297/teca_dourada_interna_50_1859_2_d6babc6cc6921d0e10b87ae78f910ca6_20220621171710.jpg" alt="Teca" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Transporte</span>
                <h3 className="obj-nome">Teca</h3>
                <span className="obj-latim">Pyxis</span>
                <div className="obj-desc">Pequeno estojo de metal usado por ministros para levar a Eucaristia aos doentes e idosos fora da igreja.</div>
              </div>
            </div>
          </div>
        </section>
        <section id="alfaias">
          <h2>II. Alfaias (Os Panos Sagrados)</h2>
          <p>Devem ser de linho puro ou fibra nobre, sempre impecavelmente brancos.</p>
          <div className="grid-objetos">
            <div className="obj-card">
              <div className="obj-img-area"><img src="/img/objetos-liturgicos/8d7615c626a4.jpg" alt="Corporal" loading="lazy" decoding="async" /></div>
              <div className="obj-info">
                <span className="obj-cat">Essencial</span>
                <h3 className="obj-nome">Corporal</h3>
                <span className="obj-latim">Corporale</span>
                <div className="obj-desc">Quadrado de linho engomado, dobrado em nove partes. É estendido no altar para receber o cálice e a patena.</div>
                <div className="nota-liturgica"><strong>Função:</strong> Sua missão é recolher qualquer fragmento (Corpo) ou gota (Sangue) que possa cair. Simboliza o Santo Sudário.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJzz10uX9JpNacHmngqPK-Jkmv9N1DOC7EVw&s" alt="Sanguíneo" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Purificação</span>
                <h3 className="obj-nome">Sanguíneo</h3>
                <span className="obj-latim">Purificatorium</span>
                <div className="obj-desc">Retângulo de linho usado para enxugar o cálice, a patena e os lábios/dedos do sacerdote após a comunhão.</div>
              </div>
            </div>
            <div id="alfaias-menores"></div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="/img/objetos-liturgicos/4de595c508ce.jpg" alt="Pala" loading="lazy" decoding="async" /></div>
              <div className="obj-info">
                <span className="obj-cat">Proteção</span>
                <h3 className="obj-nome">Pala</h3>
                <span className="obj-latim">Palla</span>
                <div className="obj-desc">Cartão quadrado rígido, revestido de linho branco. Serve para cobrir o cálice e evitar que caiam impurezas (poeira ou insetos) no Preciosíssimo Sangue.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="/img/objetos-liturgicos/a28190b018e1.jpg" alt="Manustérgio" loading="lazy" decoding="async" /></div>
              <div className="obj-info">
                <span className="obj-cat">Lavabo</span>
                <h3 className="obj-nome">Manustérgio</h3>
                <span className="obj-latim">Manutergium</span>
                <div className="obj-desc">Pequena toalha usada exclusivamente para o sacerdote enxugar as mãos durante o rito do Lavabo (purificação simbólica das mãos).</div>
              </div>
            </div>
          </div>
        </section>
        <section id="vasilhames">
          <h2>III. Serviço do Altar</h2>
          <div className="grid-objetos">
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTR4CMj-xtTOPxlZaWfI8nkP45aja1AeUtqYg&s" alt="Galhetas" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Ofertório</span>
                <h3 className="obj-nome">Galhetas</h3>
                <span className="obj-latim">Urceoli</span>
                <div className="obj-desc">Par de pequenos jarros (vidro ou metal) contendo a água e o vinho para a consagração. O vinho simboliza a divindade e a água (uma gota) a humanidade que se une a Cristo.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://images.tcdn.com.br/img/img_prod/666632/jarro_com_bacia_grande_trabalhado_35cm_1500ml_1007515_1_ad8da50735fffc0cee0419148a6e4101_20241009132804.jpg" alt="Lavabo" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Purificação</span>
                <h3 className="obj-nome">Jarro e Bacia (Lavabo)</h3>
                <div className="obj-desc">Conjunto usado para lavar as mãos do sacerdote (ou do Bispo) durante a Missa.</div>
              </div>
            </div>
            <div id="sinais"></div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT06UuEhm_EwWsTS8xIbpJbFhzGSV9_oSlBag&s" alt="Sineta" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Atenção</span>
                <h3 className="obj-nome">Sineta (Carrilhão)</h3>
                <div className="obj-desc">Pequeno sino tocado na Epiclese (quando o Espírito Santo desce) e nas Elevações da Hóstia e do Cálice, para chamar a atenção dos fiéis para o milagre que ocorre.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKeQaPnVryhsbF-tCsol7JNph6w9yEE9f0MQ&s" alt="Aspersório" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Bênção</span>
                <h3 className="obj-nome">Caldeirinha e Aspersório</h3>
                <div className="obj-desc">O balde (Caldeirinha) contém a água benta. O instrumento (Aspersório/Hissope) é usado para aspergir o povo ou objetos, recordando o Batismo.</div>
              </div>
            </div>
          </div>
        </section>
        <section id="procissao">
          <h2>IV. Sinais de Procissão</h2>
          <div className="grid-objetos">
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://paramentosliturgicos.cdn.magazord.com.br/img/2021/04/produto/2785/800ln-cr.jpg?ims=fit-in/400x400/filters:fill(white)" alt="Turíbulo" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Incenso</span>
                <h3 className="obj-nome">Turíbulo</h3>
                <span className="obj-latim">Thuribulum</span>
                <div className="obj-desc">Vaso de metal suspenso por correntes onde se queimam as brasas e o incenso. A fumaça simboliza a oração dos santos subindo a Deus e a presença da nuvem divina.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://images.tcdn.com.br/img/img_prod/666632/naveta_nave_leve_404_dourada_1006807_1_65192a9f92356ba3bad46f0a3ee4c7ad_20241009132957.jpg" alt="Naveta" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Incenso</span>
                <h3 className="obj-nome">Naveta</h3>
                <span className="obj-latim">Navicula</span>
                <div className="obj-desc">Vaso em forma de barco (representando a Igreja, a Barca de Pedro) onde se guarda o incenso em grão antes de ser colocado no fogo.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area"><img src="https://commons.wikimedia.org/wiki/Special:FilePath/Processional_Cross_MET_DP112974.jpg?width=600" alt="Cruz Processional" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Símbolo Maior</span>
                <h3 className="obj-nome">Cruz Processional</h3>
                <div className="obj-desc">Crucifixo elevado numa haste alta. Abre as procissões de entrada e saída, indicando que a comunidade segue a Cristo Crucificado e Ressuscitado.</div>
              </div>
            </div>
            <div className="obj-card">
              <div className="obj-img-area">[Image of Altar candles] <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoGW3VIgbpk_GYKsJtFWIBnq6ObAUf-ezQiA&s" alt="Castiçais" loading="lazy" decoding="async" referrerPolicy="no-referrer" /></div>
              <div className="obj-info">
                <span className="obj-cat">Luz</span>
                <h3 className="obj-nome">Castiçais (Círios)</h3>
                <div className="obj-desc">Suportes para as velas. No altar, representam a Luz de Cristo. Devem ser acesos para toda ação litúrgica (mínimo de 2, máximo de 6 ou 7).</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
