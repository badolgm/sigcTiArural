// MentoriaVivaPage.jsx — vista delgada para la ruta /mentoria (Subpaso 2B)
// No duplica TopNav ni VoiceAssistant: App.jsx ya los renderiza una sola vez.

import React from 'react';
import MentoriaVivaPanel from './MentoriaVivaPanel.jsx';

const MentoriaVivaPage = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
    <MentoriaVivaPanel />
  </div>
);

export default MentoriaVivaPage;
