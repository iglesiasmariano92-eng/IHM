import { registerSource } from './GlucoseSource';
import { DemoSource } from './DemoSource';
import { ManualSource } from './ManualSource';

registerSource(new DemoSource());
registerSource(new ManualSource());

export { getSource } from './GlucoseSource';
export type { GlucoseSource } from './GlucoseSource';
