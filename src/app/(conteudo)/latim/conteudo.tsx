import { GrupoAbas, ListaAbas, PainelAba } from "@/components/editorial/Abas";
import { Glossario } from "@/components/editorial/Glossario";

// Conteúdo convertido de liturgia-br.blogspot.com/p/latim.html
// (scripts/migracao/html-para-tsx.mjs) e revisado manualmente.
export default function Conteudo() {
  return (
    <>
      <header className="ed-abertura">
        <span className="ed-sobretitulo">Α Ω • Lingua Ecclesiae</span>
        <h1>A Língua Latina</h1>
        <p>O Idioma Imutável, Universal e Sagrado da Igreja</p>
      </header>
      <GrupoAbas inicial="fundacao" ids={["fundacao","pronuncia","oracoes","missa","canto","glossario"]}>
        <ListaAbas abas={[{"id":"fundacao","rotulo":"Visão Geral","icone":"fas fa-landmark"},{"id":"pronuncia","rotulo":"Pronúncia Romana","icone":"fas fa-comment-dots"},{"id":"oracoes","rotulo":"Orações (Preces)","icone":"fas fa-hands-praying"},{"id":"missa","rotulo":"A Santa Missa","icone":"fas fa-wine-glass"},{"id":"canto","rotulo":"Canto Gregoriano","icone":"fas fa-music"},{"id":"glossario","rotulo":"Glossário","icone":"fas fa-book-open"}]} />
        <PainelAba id="fundacao">
          <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Graduale_Aboense_2.jpg?width=1200" alt="Página de um gradual medieval (Graduale Aboense, séc. XV)" className="imagem-decorativa" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          <p className="ed-capitular">A Santa Igreja Católica Apostólica Romana guarda e defende o uso do latim não por um mero saudosismo histórico, mas por uma profunda necessidade teológica, jurídica e espiritual. Sendo uma língua “morta” — ou seja, fixa, que não está sujeita à evolução orgânica, gírias e mutações culturais do dia a dia —, ela oferece uma <strong>estabilidade dogmática inigualável</strong>.</p>
          <p>O que a Igreja definiu num Concílio há 500 ou 1.500 anos significa, em latim, exatamente a mesma coisa hoje. As heresias e as ambiguidades prosperam na fluidez das línguas modernas, mas encontram uma barreira de ferro na precisão arquitetônica da gramática latina.</p>
          <div className="citacao-magisterio">
            <p>“A língua latina, que podemos chamar verdadeiramente católica [...] é imutável e não vulgar, sendo dotada de uma majestade e nobreza particulares. Ela é o vínculo admirável que une a Igreja de hoje à de ontem e à de amanhã.”</p>
            Papa São João XXIII, Constituição Apostólica Veterum Sapientia (1962)
          </div>
          <h2 className="section-title">Os Três Pilares do Latim Eclesiástico</h2>
          <div className="bento-grid">
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-globe" aria-hidden="true"></i></div>
              <h3>Universalidade</h3>
              <p>O latim unifica todos os católicos do mundo. Derruba a Torre de Babel. Um fiel pode ir à Missa no Japão, no Brasil ou na Polônia, e a voz da Igreja será exatamente a mesma. Ninguém é estrangeiro na liturgia latina.</p>
            </div>
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-anchor" aria-hidden="true"></i></div>
              <h3>Imutabilidade</h3>
              <p>Sendo uma língua fixada, as palavras não mudam de sentido com a moda cultural. A palavra <em>“gratia”</em> ou <em>“substantia”</em> manterá seu rigor teológico até o fim dos tempos, protegendo o dogma de más interpretações.</p>
            </div>
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-church" aria-hidden="true"></i></div>
              <h3>Senso de Sagrado</h3>
              <p>O latim atua como um “véu acústico” sobre a Liturgia. Ao usar um idioma separado do uso secular de rua, a Igreja sinaliza que cruzamos as portas do templo e entramos no espaço sagrado da eternidade.</p>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="pronuncia">
          <h2 className="section-title">Pronúncia Eclesiástica (Romana)</h2>
          <p className="ed-capitular">Diferente do latim clássico (reconstituído pelos acadêmicos e focado na Roma de Júlio César), a Igreja adotou a <strong>Pronúncia Romana</strong> (Italianizada). Ela se desenvolveu organicamente ao longo dos séculos nos coros das catedrais e foi padronizada pelo Papa São Pio X no início do século XX para a execução unificada do canto gregoriano.</p>
          <div>
            <table className="tabela-liturgica">
              <thead>
                <tr>
                  <th>Regra Fonética</th>
                  <th>Exemplo (Latim)</th>
                  <th>Como se lê (Som aproximado)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="tb-regra">AE / OE</td>
                  <td className="tb-exemplo">Caelis / Coelestis</td>
                  <td>Lê-se como um <strong>“E”</strong> aberto. <em>(Tchélis / Tcheléstis)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">C (antes de E, I, AE, OE)</td>
                  <td className="tb-exemplo">Civitas / Caelum</td>
                  <td>Lê-se com som de <strong>“TCH”</strong>. <em>(Tchívitas / Tchélum)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">CC (antes de E, I)</td>
                  <td className="tb-exemplo">Ecce / Peccata</td>
                  <td>Lê-se como <strong>“T-TCH”</strong> longo. <em>(Ét-tche / Péc-cata)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">CH</td>
                  <td className="tb-exemplo">Christus / Cherubim</td>
                  <td>Lê-se sempre com som de <strong>“K”</strong>. <em>(Krístus / Kerubím)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">G (antes de E, I, AE, OE)</td>
                  <td className="tb-exemplo">Regina / Unigenitum</td>
                  <td>Lê-se com som de <strong>“DJ”</strong> mole. <em>(Redjína / Unidjênitum)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">GN</td>
                  <td className="tb-exemplo">Agnus / Magnificat</td>
                  <td>Lê-se com som de <strong>“NH”</strong>. <em>(Ánhus / Manhíficat)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">H</td>
                  <td className="tb-exemplo">Hosanna / Mihi</td>
                  <td>Sempre mudo. Exceto em <em>mihi</em> e <em>nihil</em>, que se lê <strong>“K”</strong> <em>(Míki / Níkil)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">J</td>
                  <td className="tb-exemplo">Jesus / Majestas</td>
                  <td>O “J” é apenas um “i” semivocálico. Lê-se <strong>“I”</strong> <em>(Iésus / Maiéstas)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">SC (antes de E, I, AE, OE)</td>
                  <td className="tb-exemplo">Descendit / Suscipe</td>
                  <td>Lê-se como <strong>“CH”</strong> de chave. <em>(Dechêndit / Súchipe)</em>.</td>
                </tr>
                <tr>
                  <td className="tb-regra">TI (seguido de vogal)</td>
                  <td className="tb-exemplo">Gratia / Pontio</td>
                  <td>Lê-se <strong>“TSI”</strong>. <em>(Grátsia / Pôntsio)</em>. *Exceto se precedido de S, X, T.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </PainelAba>
        <PainelAba id="oracoes">
          <h2 className="section-title">Thesaurus Precum (Tesouro de Orações)</h2>
          <p className="ed-capitular">A Igreja incentiva os fiéis a conhecerem as orações básicas em latim. Através da oração lado a lado (bilingue), a mente absorve a estrutura do idioma sagrado de forma devota e natural.</p>
          <div className="bilingual-grid">
            <div className="bilingual-header">{"Signum Crucis & Gloria Patri"}</div>
            <div className="col-lat">In nomine Patris, et Filii, et Spiritus Sancti. Amen.<br /><br /> Gloria Patri, et Filio, et Spiritui Sancto.<br /> Sicut erat in principio, et nunc, et semper,<br /> et in saecula saeculorum. Amen.</div>
            <div className="col-pt">Em nome do Pai, e do Filho, e do Espírito Santo. Amém.<br /><br /> Glória ao Pai, e ao Filho e ao Espírito Santo.<br /> Como era no princípio, agora e sempre,<br /> e pelos séculos dos séculos. Amém.</div>
          </div>
          <div className="bilingual-grid">
            <div className="bilingual-header">Pater Noster (A Oração do Senhor)</div>
            <div className="col-lat">Pater noster, qui es in caelis,<br /> sanctificetur nomen tuum.<br /> Adveniat regnum tuum.<br /> Fiat voluntas tua, sicut in caelo et in terra.<br /><br /> Panem nostrum quotidianum da nobis hodie,<br /> et dimitte nobis debita nostra<br /> sicut et nos dimittimus debitoribus nostris.<br /> Et ne nos inducas in tentationem,<br /> sed libera nos a malo. Amen.</div>
            <div className="col-pt">Pai Nosso que estais nos céus,<br /> santificado seja o vosso nome.<br /> Venha a nós o vosso reino.<br /> Seja feita a vossa vontade, assim na terra como no céu.<br /><br /> O pão nosso de cada dia nos dai hoje,<br /> perdoai-nos as nossas ofensas<br /> assim como nós perdoamos a quem nos tem ofendido.<br /> E não nos deixeis cair em tentação,<br /> mas livrai-nos do mal. Amém.</div>
          </div>
          <div className="bilingual-grid">
            <div className="bilingual-header">Ave Maria</div>
            <div className="col-lat">Ave Maria, gratia plena, Dominus tecum.<br /> Benedicta tu in mulieribus,<br /> et benedictus fructus ventris tui, Iesus.<br /><br /> Sancta Maria, Mater Dei,<br /> ora pro nobis peccatoribus,<br /> nunc, et in hora mortis nostrae. Amen.</div>
            <div className="col-pt">Ave Maria, cheia de graça, o Senhor é convosco.<br /> Bendita sois vós entre as mulheres,<br /> e bendito é o fruto do vosso ventre, Jesus.<br /><br /> Santa Maria, Mãe de Deus,<br /> rogai por nós, pecadores,<br /> agora e na hora de nossa morte. Amém.</div>
          </div>
          <div className="bilingual-grid">
            <div className="bilingual-header">Salve Regina</div>
            <div className="col-lat">Salve, Regina, Mater misericordiae,<br /> vita, dulcedo, et spes nostra, salve.<br /> Ad te clamamus exsules filii Hevae,<br /> ad te suspiramus, gementes et flentes<br /> in hac lacrimarum valle.<br /><br /> Eia, ergo, advocata nostra, illos tuos<br /> misericordes oculos ad nos converte;<br /> Et Iesum, benedictum fructum ventris tui,<br /> nobis post hoc exsilium ostende.<br /> O clemens, O pia, O dulcis Virgo Maria.</div>
            <div className="col-pt">Salve Rainha, Mãe de misericórdia,<br /> vida, doçura e esperança nossa, salve.<br /> A vós bradamos, os degredados filhos de Eva,<br /> a vós suspiramos, gemendo e chorando<br /> neste vale de lágrimas.<br /><br /> Eia, pois, advogada nossa,<br /> esses vossos olhos misericordiosos a nós volvei;<br /> e depois deste desterro mostrai-nos Jesus,<br /> bendito fruto do vosso ventre.<br /> Ó clemente, ó piedosa, ó doce Virgem Maria.</div>
          </div>
          <div className="bilingual-grid">
            <div className="bilingual-header">Sancte Michael (Contra os Combates)</div>
            <div className="col-lat">Sancte Michael Archangele, defende nos in proelio;<br /> contra nequitiam et insidias diaboli esto praesidium.<br /> Imperet illi Deus, supplices deprecamur:<br /> tuque, Princeps militiae caelestis,<br /> Satanam aliosque spiritus malignos,<br /> qui ad perditionem animarum pervagantur in mundo,<br /> divina virtute, in infernum detrude. Amen.</div>
            <div className="col-pt">São Miguel Arcanjo, defendei-nos no combate;<br /> sede o nosso refúgio contra as maldades e ciladas do demônio.<br /> Ordene-lhe Deus, instantemente o pedimos:<br /> e vós, príncipe da milícia celeste,<br /> pela virtude divina, precipitai no inferno a satanás<br /> e aos outros espíritos malignos<br /> que andam pelo mundo para perder as almas. Amém.</div>
          </div>
        </PainelAba>
        <PainelAba id="missa">
          <h2 className="section-title">Diálogos do Rito Romano</h2>
          <p className="ed-capitular">A participação ativa exigida pelo Concílio Vaticano II pressupõe que os fiéis saibam unir suas vozes à do Sacerdote. Conhecer as respostas fundamentais da Santa Missa em latim é conectar-se ao coro de santos que, por séculos, rezaram com as exatas mesmas palavras.</p>
          <div className="bilingual-grid">
            <div className="bilingual-header">{"Rito Inicial & Saudação"}</div>
            <div className="col-lat"><span className="rubrica-ator">Sacerdos:</span> In nomine Patris, et Filii, et Spiritus Sancti.<br /> <span className="rubrica-ator">Populus:</span> Amen.<br /><br /> <span className="rubrica-ator">Sacerdos:</span> Dominus vobiscum.<br /> <span className="rubrica-ator">Populus:</span> Et cum spiritu tuo.</div>
            <div className="col-pt"><span className="rubrica-ator">Sacerdote:</span> Em nome do Pai, e do Filho, e do Espírito Santo.<br /> <span className="rubrica-ator">Povo:</span> Amém.<br /><br /> <span className="rubrica-ator">Sacerdote:</span> O Senhor esteja convosco.<br /> <span className="rubrica-ator">Povo:</span> Ele está no meio de nós. (Lit: E com o teu espírito).</div>
          </div>
          <div className="bilingual-grid">
            <div className="bilingual-header">Evangelho</div>
            <div className="col-lat"><span className="rubrica-ator">Sacerdos:</span> Dominus vobiscum.<br /> <span className="rubrica-ator">Populus:</span> Et cum spiritu tuo.<br /><br /> <span className="rubrica-ator">Sacerdos:</span> Lectio sancti Evangelii secundum N.<br /> <span className="rubrica-ator">Populus:</span> Gloria tibi, Domine.</div>
            <div className="col-pt"><span className="rubrica-ator">Sacerdote:</span> O Senhor esteja convosco.<br /> <span className="rubrica-ator">Povo:</span> Ele está no meio de nós.<br /><br /> <span className="rubrica-ator">Sacerdote:</span> Proclamação do Evangelho de Jesus Cristo segundo N.<br /> <span className="rubrica-ator">Povo:</span> Glória a vós, Senhor.</div>
          </div>
          <div className="bilingual-grid">
            <div className="bilingual-header">Início da Oração Eucarística (Prefácio)</div>
            <div className="col-lat"><span className="rubrica-ator">Sacerdos:</span> Sursum corda.<br /> <span className="rubrica-ator">Populus:</span> Habemus ad Dominum.<br /><br /> <span className="rubrica-ator">Sacerdos:</span> Gratias agamus Domino Deo nostro.<br /> <span className="rubrica-ator">Populus:</span> Dignum et iustum est.</div>
            <div className="col-pt"><span className="rubrica-ator">Sacerdote:</span> Corações ao alto.<br /> <span className="rubrica-ator">Povo:</span> O nosso coração está em Deus.<br /><br /> <span className="rubrica-ator">Sacerdote:</span> Demos graças ao Senhor, nosso Deus.<br /> <span className="rubrica-ator">Povo:</span> É nosso dever e nossa salvação. (Lit: É digno e justo).</div>
          </div>
          <div className="bilingual-grid">
            <div className="bilingual-header">{"Rito da Comunhão & Despedida"}</div>
            <div className="col-lat"><span className="rubrica-ator">Sacerdos:</span> Ecce Agnus Dei, ecce qui tollit peccata mundi.<br /> <span className="rubrica-ator">Populus:</span> Domine, non sum dignus, ut intres sub tectum meum: sed tantum dic verbo, et sanabitur anima mea.<br /><br /> <span className="rubrica-ator">Sacerdos:</span> Ite, missa est.<br /> <span className="rubrica-ator">Populus:</span> Deo gratias.</div>
            <div className="col-pt"><span className="rubrica-ator">Sacerdote:</span> Eis o Cordeiro de Deus, que tira o pecado do mundo.<br /> <span className="rubrica-ator">Povo:</span> Senhor, eu não sou digno(a) de que entreis em minha morada, mas dizei uma palavra e serei salvo(a).<br /><br /> <span className="rubrica-ator">Sacerdote:</span> Ide em paz e o Senhor vos acompanhe. (Lit: Ide, a missão foi dada).<br /> <span className="rubrica-ator">Povo:</span> Graças a Deus.</div>
          </div>
        </PainelAba>
        <PainelAba id="canto">
          <img src="https://commons.wikimedia.org/wiki/Special:FilePath/Gregorian_chant.gif?width=1200" alt="Notação de canto gregoriano" className="imagem-decorativa" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          <h2 className="section-title">O Canto Próprio da Liturgia Romana</h2>
          <p className="ed-capitular">A Igreja reconhece o Canto Gregoriano como o canto próprio da liturgia romana e, portanto, ele deve ter o <strong>primeiro lugar</strong> nas ações litúrgicas (SC 116). O Gregoriano não foi feito para ser acompanhado por instrumentos; ele é pura <em>monodia vocálica</em>, um sopro do Espírito cantado a uma só voz pela Igreja.</p>
          <p>A união entre o Latim e o Gregoriano é indissolúvel. As melodias (neumas) foram esculpidas ao redor dos acentos naturais das palavras latinas, de modo que traduzir uma partitura gregoriana para o português destrói a engenharia musical da oração.</p>
          <div className="bento-grid">
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-book-journal-whills" aria-hidden="true"></i></div>
              <h3>O Ordinário (Kyriale)</h3>
              <p>São os cantos cujos textos nunca mudam na Missa: <em>Kyrie, Gloria, Credo, Sanctus</em> e <em>Agnus Dei</em>. A Igreja possui 18 “missas” gregorianas em seu repertório, como a famosa Missa VIII (De Angelis) ou a Missa XI (Orbis Factor).</p>
            </div>
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-scroll" aria-hidden="true"></i></div>
              <h3>O Próprio (Graduale)</h3>
              <p>São os cantos complexos que mudam a cada domingo, acompanhando o tempo litúrgico: <em>Intróito, Gradual, Aleluia, Ofertório</em> e <em>Comunhão</em>. Eles vestem a liturgia da Palavra do dia com meditações profundas.</p>
            </div>
            <div className="bento-card">
              <div className="bento-icon"><i className="fas fa-music" aria-hidden="true"></i></div>
              <h3>Hinos e Antífonas</h3>
              <p>Composições estróficas poéticas e peças curtas usadas sobretudo na Liturgia das Horas (Breviário) e na adoração Eucarística (Ex: <em>Pange Lingua, Tantum Ergo, Veni Creator</em> e as 4 grandes antífonas Marianas).</p>
            </div>
          </div>
        </PainelAba>
        <PainelAba id="glossario">
          <h2 className="section-title">Glossário Litúrgico e Teológico</h2>
          <p>O vocabulário da fé católica, desde a Santa Missa até aos dogmas da Igreja.</p>
          
          <div>
            <Glossario categorias={[{"id":"missa","rotulo":"Liturgia"},{"id":"teologia","rotulo":"Dogma e Teologia"},{"id":"titulos","rotulo":"Títulos Sagrados"}]} termos={[ { "termo": "Introibo ad altare Dei", "significado": "Entrarei no altar de Deus. (Início da Missa Tridentina).", "categoria": "missa" }, { "termo": "Kyrie eleison", "significado": "(Grego latinizado) Senhor, tende piedade de nós.", "categoria": "missa" }, { "termo": "Gloria in excelsis Deo", "significado": "Glória a Deus nas maiores alturas.", "categoria": "missa" }, { "termo": "Mea culpa, mea maxima culpa", "significado": "Por minha culpa, minha tão grande culpa.", "categoria": "missa" }, { "termo": "Oremus", "significado": "Oremos. Convite à oração sacerdotal (Coleta).", "categoria": "missa" }, { "termo": "Sanctus, Sanctus, Sanctus", "significado": "Santo, Santo, Santo.", "categoria": "missa" }, { "termo": "Hoc est enim Corpus meum", "significado": "Isto é o meu Corpo. (Palavras da Consagração e Transubstanciação).", "categoria": "missa" }, { "termo": "Mysterium Fidei", "significado": "Mistério da Fé.", "categoria": "missa" }, { "termo": "Agnus Dei", "significado": "Cordeiro de Deus.", "categoria": "missa" }, { "termo": "Ite, missa est", "significado": "Ide, a missa terminou (lit: Ide, o envio foi feito).", "categoria": "missa" }, { "termo": "Deo Gratias", "significado": "Demos Graças a Deus.", "categoria": "missa" }, { "termo": "In saecula saeculorum", "significado": "Pelos séculos dos séculos (Amém).", "categoria": "missa" }, { "termo": "Transubstantiatio", "significado": "Transubstanciação. A mudança da substância do pão e do vinho no Corpo e Sangue de Cristo.", "categoria": "teologia" }, { "termo": "Ex Cathedra", "significado": "“Da Cadeira”. Pronunciamento infalível do Papa como Pastor Universal.", "categoria": "teologia" }, { "termo": "Ad Orientem", "significado": "Voltado para o Oriente (para o altar litúrgico/cruz), aguardando a volta gloriosa de Cristo.", "categoria": "teologia" }, { "termo": "In Persona Christi Capitis", "significado": "Na pessoa de Cristo Cabeça. O estado sacramental do sacerdote ao celebrar a Eucaristia ou Absolver os pecados.", "categoria": "teologia" }, { "termo": "Lex orandi, lex credendi", "significado": "A lei da oração é a lei da crença. A liturgia dita a doutrina da Igreja.", "categoria": "teologia" }, { "termo": "Filioque", "significado": "“E do Filho”. Cláusula do Credo afirmando que o Espírito Santo procede do Pai e do Filho.", "categoria": "teologia" }, { "termo": "Extra Ecclesiam nulla salus", "significado": "Fora da Igreja não há salvação (Axioma dogmático dos Padres da Igreja).", "categoria": "teologia" }, { "termo": "Mater Dei / Theotokos", "significado": "Mãe de Deus. Dogma mariano supremo definido em Éfeso.", "categoria": "titulos" }, { "termo": "Rex Regum", "significado": "Rei dos Reis (Título de Jesus Cristo).", "categoria": "titulos" }, { "termo": "Pontifex Maximus", "significado": "Sumo Pontífice. O Construtor Supremo de Pontes (O Santo Padre, o Papa).", "categoria": "titulos" }, { "termo": "Servus servorum Dei", "significado": "Servo dos servos de Deus. Título de humildade adotado pelos Papas desde São Gregório Magno.", "categoria": "titulos" }, { "termo": "Corpus Christi", "significado": "O Corpo de Cristo (A Eucaristia e a própria Igreja).", "categoria": "titulos" }, { "termo": "Stella Maris", "significado": "Estrela do Mar (Título de proteção mariana).", "categoria": "titulos" } ]} />
          </div>
        </PainelAba>
      </GrupoAbas>
    </>
  );
}
