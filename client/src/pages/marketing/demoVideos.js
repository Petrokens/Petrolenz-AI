import eciDemoVideo from '@/assets/vid/eci.mp4';
import pciDemoVideo from '@/assets/vid/pci.mp4';
import priDemoVideo from '@/assets/vid/pri.mp4';
import criDemoVideo from '@/assets/vid/cri.mp4';
import riiDemoVideo from '@/assets/vid/ria.mp4';
import teiDemoVideo from '@/assets/vid/tbe-tq.mp4';
import dqiDemoVideo from '@/assets/vid/qa&qc.mp4';
import cdiDemoVideo from '@/assets/vid/cdi.mp4';

/**
 * Local module demo recordings under `src/assets/vid`.
 * Keys match case-study slugs (and common aliases).
 */
export const DEMO_VIDEOS_BY_SLUG = {
  dqi: dqiDemoVideo,
  'qa-qc': dqiDemoVideo,
  qaqc: dqiDemoVideo,
  cdi: cdiDemoVideo,
  'cross-doc': cdiDemoVideo,
  crossdoc: cdiDemoVideo,
  edi: eciDemoVideo,
  eci: eciDemoVideo,
  pci: pciDemoVideo,
  pri: priDemoVideo,
  cri: criDemoVideo,
  rii: riiDemoVideo,
  ria: riiDemoVideo,
  tei: teiDemoVideo,
  'tbe-tq': teiDemoVideo,
  tbetq: teiDemoVideo,
};

export function getDemoVideoSrc(slug) {
  if (!slug) return null;
  return DEMO_VIDEOS_BY_SLUG[String(slug).toLowerCase()] || null;
}
