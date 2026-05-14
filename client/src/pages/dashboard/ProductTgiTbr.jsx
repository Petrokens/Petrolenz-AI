import Process from './Process';

export default function ProductTgiTbr() {
  return (
    <Process
      workflow="tbe_tq"
      pageTitle="TBE & TQ"
      pageDescription="Upload bids, RFQs, proposals, or technical correspondence and generate a structured TBE & TQ report."
      generateButtonLabel="Start TBE & TQ analysis"
      generatingButtonLabel="Generating TBE & TQ report…"
    />
  );
}
