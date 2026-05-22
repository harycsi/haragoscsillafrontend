import { BrowserRouter, Routes, Route} from 'react-router-dom';
import {Button, Card, Container, Form, Row, Col} from 'react-bootstrap';
import axios from 'axios';
import React = require('react');
import useState = require('react');
import useEffect = require('react');
import useContext = require('react');

interface Esemeny{
  id: number;
  kategoria_id: number;
  esemeny_nev: string;
  leiras: string;
  datum: Date;
  resztvevok: number;
  ar: number;
  kepUrl: string;
  kategoria?:KategoriaTipus;
}

interface KategoriaTipus {
  id: number;
  kategoria_nev: string;
}

interface EsemenyContextType{
  searchTerm: string;
  setSearchTerm: (val:string) => void;
  sortBy: string;
  setSortBy: (val:string) => void;
  esemenyek: Esemeny[];
  setEsemenyek: React.Dispatch<React.SetStateAction<Esemeny[]>>;
  selectedEsemeny: Esemeny | null;
  setSelectedEsemeny: React.Dispatch<React.SetStateAction<Esemeny|null>>;
  handleSearch: (term: string) => void;
  categories: KategoriaTipus[];
}

export const EsemenyContext = createContext<EsemenyContextType | undefined>(undefined);

export const EsemenyProvider = ({children}:{children: React.ReactNode}) => {
  const[searchTerm, setSearchTerm] = useState("");
  const[sortBy, setSortBy] = useState("");
  const[esemenyek, setEsemenyek] = useState<Esemeny[]>([]);
  const[selectedEsemeny, setSelectedEsemeny] = useState<Esemeny[] | null>(null);
  const[categories, setCategories] = useState<KategoriaTipus[]>([]);

  const fetchEsemenyek = async () => {
    try{
      const katRes = await axios.get('http://localhost:8000/api/kategoriak', {
      });
      setCategories(katRes.data);
      const esemRes = await axios.get('http://localhost:8000/api/esemenyek', {
      });
      setEsemenyek(esemRes.data);
    }catch(err){
      console.error("Hiba a letöltéskor", err);
    }
  };

  useEffect(() => {
    fetchEsemenyek();
  }, []);

   useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      const url = sortBy
      ? '/esemenyek/kategoria?query=${sortBy}'
      :'/esemenyek';
      axios.get(url)
      .then(res=> setEsemenyek(res.data))
      .catch(err=> console.error("Hiba: ", err));
    },300);
    return() => clearTimeout(delayDebounceFn);
    }, [sortBy]);

    const contextValue = {esemenyek, searchTerm, sortBy, setEsemenyek, 
      setSearchTerm, setSortBy, handleSearch: setSearchTerm, selectedEsemeny, setSelectedEsemeny, 
      fetchEsemenyek, categories
    };

    return(
      <EsemenyContext.Provider value={contextValue}>
        {children}
        </EsemenyContext.Provider>
    );
};

export const EsemenySzervezo=()=>{
  const {esemenyek, selectedEsemeny, setSelectedEsemeny} = useEsemeny();

  return(
    <Container className="py-5">
      <header className='text-center mb-5'>
        <h1 className='display-4 fw-bold text-success'>Események neked</h1>
        <div className='d-flex justify-content-start'>
          <KategoriaSelect/>
        </div>
      </header>

      {selectedEsemeny && <CardEsemeny/>}
      </Container>

  );
};

const useEsemeny=()=>{
  const context=useContext(EsemenyContext);
  if(!context) throw Error("Nincs Provider átadva a komponnesnek!");
  return context;
}

const KategoriaSelect=()=>{
  const {sortBy, setSortBy, categories} = useEsemeny();

  return(
    <Form onSubmit={(e)=>e.preventDefault()} className="d-flex align-items-center gap-2">
      <Form.Label className="mb-0 fw-medium text-muted text-nowrap">Válassz típust!</Form.Label>
      <Form.Select
        size="sm"
        className="shadow-sm"
        style={{minWidth: '180px'}}
        value={sortBy}
        onChange={(e)=>setSortBy(e.target.value)}
>
    <option value="">Összes listázása</option>
    {categories.map(kat=>(
      <option key={kat.id} value={kat.id}>{kat.kategoria_nev}</option>
    ))}
    </Form.Select>
    </Form>
  );
};

const CardEsemeny=()=>{
  const {selectedEsemeny, setSelectedEsemeny} = useEsemeny();

  if(!selectedEsemeny) return null;

  return(
    <Card className="h-100 shadow-sm border-0 bg-light">
      <Card.Header className="bg-white border-bottom-0 pt-4 pb-2 px-4 d-flex justify-content-between align-items-start">
        <h2 className='h4 fw-bold mb-1 text-dark'>{selectedEsemeny.esemeny_nev}</h2>
        <Button 
          variant="success" 
          onClick={()=>setSelectedEsemeny(null)}
          >Én is részt veszek
        </Button>
      </Card.Header>
      <Row xs={1} md={2} lg={3} className="g-4  mb-5 bg-light">
        {selectedEsemeny.kepUrl && (
          <Col md={5} className="d-flex align-items-strech">
            <Card.Img
            src={selectedEsemeny.kepUrl}
            alt={selectedEsemeny.esemeny_nev}
            className="rounded-0 w-100 h-100"
            style={{minHeight: '150px', maxHeight: '100%', objectFit: 'cover'}}
            />
          </Col>
        )}

        <Col md={selectedEsemeny.kepUrl ? 7:12}>
        <Card.Body className="d-flex flex-column h-100 p-4">
          <h6 className='text-uppercase text-muted small fw-bold mb-2'>{selectedEsemeny.kategoria_nev}</h6>
          <h6 className='text-uppercase text-muted small fw-bold mb-2'>{selectedEsemeny.datum}</h6>
          <h6 className='text-uppercase text-muted small fw-bold mb-2'>{selectedEsemeny.leiras}</h6>
          <h6 className='text-uppercase text-muted small fw-bold mb-2'>{selectedEsemeny.ar}</h6>
          <Card.Text className="text-dark leading-relaxed mb-0">
            {selectedEsemeny.resztvevok}
          </Card.Text>
        </Card.Body>
        </Col>
      </Row>
    </Card>
  );
};


function App() {
  return (
    <EsemenyProvider>
      <BrowserRouter>
        <Routes>
        <Route path="/" element={<EsemenySzervezo />}>
         </Routes>
         </BrowserRouter>
         </EsemenyProvider> 
  );
}

export default App;