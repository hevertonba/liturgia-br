import { Indice } from "@/components/editorial/Indice";

// Conteúdo convertido de liturgia-br.blogspot.com/p/igreja-local.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <Indice grupos={[{"titulo":"Governo Diocesano","itens":[{"href":"#diocese","rotulo":"A Diocese (Igreja Particular)"},{"href":"#curia","rotulo":"A Cúria e o Tribunal"}]},{"titulo":"Subdivisões","itens":[{"href":"#foranias","rotulo":"Foranias e Decanatos"},{"href":"#paroquia","rotulo":"A Paróquia e o Clero Local"}]},{"titulo":"A Dignidade dos Templos","itens":[{"href":"#catedral","rotulo":"1. A Catedral"},{"href":"#basilica","rotulo":"2. A Basílica (Maior e Menor)"},{"href":"#santuario","rotulo":"3. O Santuário"},{"href":"#capela","rotulo":"4. Capelas e Oratórios"}]}]} />
      <div className="ed-corpo">
        <header className="ed-abertura">
          <h1>Ecclesia Particularis</h1>
          <div className="ed-latim">A Igreja Local e os Seus Templos</div>
          <p>A ESTRUTURA JURÍDICA E ESPIRITUAL DA DIOCESE</p>
        </header>
        <section id="diocese">
          <h2>I. A Diocese (A Igreja Particular)</h2>
          <p><span className="ed-capitular">A</span> Igreja Católica não é uma “multinacional” com o Vaticano como matriz e as paróquias como filiais. Teologicamente, cada Diocese é chamada de <strong>Igreja Particular</strong>. Onde está o Bispo, rodeado pelo seu presbitério (padres) e pelos fiéis, e onde se celebra a Eucaristia, ali está a Igreja Católica em toda a sua plenitude.</p>
          <div className="canon-box"><span className="canon-ref">Cânon 369 do Código de Direito Canônico</span> “A diocese é uma porção do povo de Deus confiada ao pastoreio do Bispo com a cooperação do presbitério, de modo tal que, unida ao seu pastor e por ele congregada no Espírito Santo mediante o Evangelho e a Eucaristia, constitui uma Igreja particular, na qual está verdadeiramente presente e operante a Igreja de Cristo Una, Santa, Católica e Apostólica.”</div>
        </section>
        <div className="org-chart">
          <div className="org-node">O Bispo Diocesano</div>
          <div className="org-line-v"></div>
          <div className="org-node gold">A Cúria Diocesana (Vigário Geral, Chanceler)</div>
          <div className="org-line-v"></div>
          <div className="org-level">
            <div className="org-child">
              <div className="org-node red">Vigário Forâneo (Decanato A)</div>
              <div className="org-line-v"></div>
              <div className="org-node">Párocos</div>
            </div>
            <div className="org-child">
              <div className="org-node red">Vigário Forâneo (Decanato B)</div>
              <div className="org-line-v"></div>
              <div className="org-node">Párocos</div>
            </div>
          </div>
        </div>
        <section id="curia">
          <h2>II. A Cúria Diocesana e o Tribunal</h2>
          <p>Como o Bispo não pode estar em todos os lugares, ele governa através da <strong>Cúria Diocesana</strong>, que é o conjunto de órgãos e pessoas que o auxiliam na administração da Diocese. Os principais ofícios são:</p>
          <ul>
            <li><strong>O Vigário Geral:</strong> É o “braço direito” do Bispo. É um padre (ou bispo auxiliar) que possui o mesmo poder executivo ordinário que o Bispo Diocesano para administrar a diocese, exceto naquilo que o Bispo reservou para si.</li>
            <li><strong>O Chanceler:</strong> É o “tabelião” da Igreja. Sua função principal é redigir, despachar e guardar com extrema segurança os documentos e as atas da Cúria no Arquivo Diocesano.</li>
            <li><strong>O Ecônomo:</strong> O administrador dos bens materiais e financeiros da Diocese.</li>
            <li><strong>O Tribunal Eclesiástico:</strong> O braço judiciário. É formado por padres canonistas que julgam causas internas da Igreja, sendo a mais comum a investigação de <em>Nulidade Matrimonial</em> (verificar se um casamento foi válido ou não desde o início).</li>
          </ul>
        </section>
        <section id="foranias">
          <h2>III. As Foranias (Decanatos)</h2>
          <p>Uma diocese pode ter dezenas ou centenas de paróquias, o que torna impossível para o Bispo cuidar de cada padre individualmente. Por isso, a diocese é dividida em regiões menores chamadas <strong>Foranias</strong> (ou Decanatos/Regiões Pastorais).</p>
          <p>A Forania é um grupo de paróquias vizinhas territorialmente. O Bispo nomeia um dos párocos daquela região para ser o <strong>Vigário Forâneo</strong> (ou Decano). Ele não é “chefe” dos outros padres, mas um coordenador fraterno, responsável por promover a ação pastoral comum, verificar se os livros paroquiais estão sendo bem preenchidos e cuidar da saúde física e espiritual dos padres da sua região.</p>
        </section>
        <section id="paroquia">
          <h2>IV. A Paróquia e o Clero Local</h2>
          <p>A <strong>Paróquia</strong> é a célula viva da Igreja. É uma determinada comunidade de fiéis, constituída de maneira estável dentro da Diocese, cujo cuidado pastoral é confiado a um Pároco. Ela é o local onde os fiéis são batizados, recebem a Eucaristia, casam-se e são encomendados a Deus na morte.</p>
          <div className="canon-box"><strong>A Hierarquia do Clero Paroquial:</strong><br /><br /> <strong>1. O Pároco (Pastor Titular):</strong> É o pastor próprio da paróquia. Ele tem a obrigação jurídica e espiritual de cuidar de todas as almas do seu território. Só ele representa a paróquia juridicamente.<br /> <strong>2. O Vigário Paroquial:</strong> É um padre nomeado pelo Bispo para <em>ajudar</em> o Pároco. Ele coopera com o Pároco e trabalha sob a sua autoridade. Uma paróquia imensa pode ter vários Vigários Paroquiais.<br /> <strong>3. O Diácono (Transiente ou Permanente):</strong> Clérigo ordenado não para o sacerdócio, mas para o ministério. Auxilia na liturgia, proclama o Evangelho, batiza, assiste casamentos e cuida das obras de caridade da paróquia.</div>
        </section>
        <section id="templos">
          <h2>V. A Dignidade e a Hierarquia dos Templos</h2>
          <p>A lei da Igreja distingue rigorosamente os edifícios de culto. Não se trata apenas de tamanho arquitetônico, mas de privilégios espirituais e laços de comunhão.</p>
          <div className="temple-gallery">
            <div className="temple-card" id="catedral">
              <img src="https://diocesedebarra.com.br/wp-content/uploads/2024/07/unnamed-10.png" alt="A Catedral Diocesana da Diocese de Barra-Ba" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              <h3 className="temple-title">A Catedral</h3>
              <div className="temple-desc">A Igreja-Mãe da Diocese. O nome vem de <strong>Cathedra</strong>, a cadeira majestosa e fixa de onde o Bispo preside a liturgia e ensina o seu rebanho. É o templo de maior dignidade na Diocese. Nenhuma paróquia é “maior” que a Catedral em importância. O aniversário da dedicação da Catedral é festa em toda a Diocese.</div>
            </div>
            <div className="temple-card" id="basilica">
              <img src="https://www.civitatis.com/f/italia/roma/subida-cupula-san-pedro-589x392.jpg" alt="A Basílica de São Pedro" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              <h3 className="temple-title">A Basílica</h3>
              <div className="temple-desc">Um título de altíssima honra concedido <strong>exclusivamente pelo Papa</strong> (através de um Breve Apostólico) a igrejas de grande importância histórica, arquitetônica ou espiritual. Existem 4 Basílicas Maiores (todas em Roma) e milhares de Menores pelo mundo. Possuem os símbolos papais: a <em>Umbraculum</em> (o guarda-sol com faixas vermelhas e douradas) e o <em>Tintinnabulum</em> (um sino processional).</div>
            </div>
            <div className="temple-card" id="santuario">
              <img src="https://www.cacauechocolate.com.br/v1/wp-content/uploads/2025/10/bjl-644x470.jpg" alt="O Santuário de Bom Jesus da Lapa" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              <h3 className="temple-title">O Santuário</h3>
              <div className="temple-desc">É uma igreja ou local sagrado onde, com a aprovação do Bispo local (Santuário Diocesano), da Conferência Episcopal (Santuário Nacional) ou da Santa Sé (Santuário Internacional), acorrem <strong>numerosos peregrinos</strong> por um motivo especial de piedade (uma aparição, uma relíquia insigne, um grande milagre). Possui abundância de indulgências e confissões contínuas.</div>
            </div>
          </div>
          <h3 id="capela">E as Capelas e Oratórios?</h3>
          <p>Enquanto a Paróquia é destinada a todos os fiéis de um território, a <strong>Capela</strong> (ou igreja não paroquial) é um templo menor que pertence à paróquia, geralmente atendendo a um bairro ou comunidade rural. Já o <strong>Oratório</strong> é um local de culto destinado ao benefício de uma comunidade específica (como um convento de freiras, um colégio católico ou um hospital), onde os fiéis externos podem até participar, mas não é a finalidade principal.</p>
        </section>
      </div>
    </>
  );
}
