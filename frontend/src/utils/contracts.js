import contractsData from '../contracts.json';

export const getContractAddress = (name) => {
  return contractsData[name];
};

export const getAllContracts = () => {
  return contractsData;
};