import { createContext, useContext, type ReactNode } from 'react';
import { ApplicationServices, type ApplicationServicesType } from './dependencies';

const ApplicationServicesContext = createContext<ApplicationServicesType>(ApplicationServices);

export function ApplicationServicesProvider({ children: Children }: { children: ReactNode }) {
  return (
    <ApplicationServicesContext.Provider value={ApplicationServices}>
      {Children}
    </ApplicationServicesContext.Provider>
  );
}

export function useApplicationServices(): ApplicationServicesType {
  return useContext(ApplicationServicesContext);
}
