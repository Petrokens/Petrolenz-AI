import Process from './Process';

export default function ProductTgiTbr() {
  return (
    <Process
      workflow="tgi_tbr"
      pageTitle="TGI/TBR"
      pageDescription="Upload engineering documents and generate a structured TGI/TBR report."
      generateButtonLabel="Start TGI/TBR analysis"
      generatingButtonLabel="Generating TGI/TBR report…"
    />
  );
}
