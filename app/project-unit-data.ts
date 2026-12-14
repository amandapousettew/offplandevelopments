import units from './project-units.json';
export const publishedUnits=units;
export const unitsForProject=(code:string)=>publishedUnits.filter(unit=>unit.project===code);
