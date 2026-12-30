'use client';

import Header from './components/Header/Header';
import Main from './components/Main/Main';
import Takimlar from './components/Takimlar/Takimlar';
import Hakkimizda from './components/Hakkimizda/Hakkimizda';
import Duyurular from './components/Duyurular/Duyurular';
import Sponsorlar from './components/Sponsorlar/Sponsorlar';
import Footer from './components/Footer/Footer';


export default function Home() {



  return (
    <>
      <Header />
      <Main />
      <Duyurular />
      <Takimlar />
      
      <Hakkimizda />
      
      <Sponsorlar />
      <Footer />
    </>
  );
}
