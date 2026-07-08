import { collection, getDocs, doc, setDoc, deleteDoc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import { 
  initialUsers, 
  initialProducts, 
  initialCostCenters, 
  initialDeliveryLocations, 
  initialRequests, 
  initialLogs, 
  initialNotifications, 
  defaultConfig 
} from "../data/mockData";
import { 
  User, 
  Product, 
  CostCenter, 
  DeliveryLocation, 
  PurchaseRequest, 
  SystemLog, 
  Notification, 
  SystemConfig 
} from "../types";

export interface SystemData {
  users: User[];
  products: Product[];
  costCenters: CostCenter[];
  locations: DeliveryLocation[];
  requests: PurchaseRequest[];
  logs: SystemLog[];
  notifications: Notification[];
  config: SystemConfig;
}

// Seed helper to populate Firestore if collection is empty
async function seedCollection<T extends { id: string }>(collectionName: string, initialData: T[]): Promise<T[]> {
  const colRef = collection(db, collectionName);
  const snapshot = await getDocs(colRef);
  if (snapshot.empty) {
    console.log(`Seeding Firestore collection: ${collectionName}`);
    // Save each document asynchronously
    const promises = initialData.map(item => 
      setDoc(doc(db, collectionName, item.id), item)
    );
    await Promise.all(promises);
    return initialData;
  } else {
    return snapshot.docs.map(doc => doc.data() as T);
  }
}

export async function loadAllCollectionsFromFirestore(): Promise<SystemData> {
  // Load collections
  const [users, products, costCenters, locations, requests, logs, notifications] = await Promise.all([
    seedCollection<User>("users", initialUsers),
    seedCollection<Product>("products", initialProducts),
    seedCollection<CostCenter>("costCenters", initialCostCenters),
    seedCollection<DeliveryLocation>("locations", initialDeliveryLocations),
    seedCollection<PurchaseRequest>("requests", initialRequests),
    seedCollection<SystemLog>("logs", initialLogs),
    seedCollection<Notification>("notifications", initialNotifications)
  ]);

  // Load config document
  const configDocRef = doc(db, "config", "system");
  const configSnapshot = await getDoc(configDocRef);
  let config = defaultConfig;

  if (configSnapshot.exists()) {
    config = configSnapshot.data() as SystemConfig;
  } else {
    console.log("Seeding system config to Firestore");
    await setDoc(configDocRef, defaultConfig);
  }

  // Sort requests and logs to keep descending order
  // Assuming purchase requests have a numeric id or chronological id
  const sortedRequests = [...requests].sort((a, b) => b.id.localeCompare(a.id));
  const sortedLogs = [...logs].sort((a, b) => b.id.localeCompare(a.id));
  const sortedNotifications = [...notifications].sort((a, b) => b.id.localeCompare(a.id));

  return {
    users,
    products,
    costCenters: costCenters,
    locations: locations,
    requests: sortedRequests,
    logs: sortedLogs,
    notifications: sortedNotifications,
    config
  };
}

export async function saveDocument(collectionName: string, id: string, data: any) {
  try {
    await setDoc(doc(db, collectionName, id), data);
  } catch (error) {
    console.error(`Error saving document in ${collectionName}/${id}:`, error);
    throw error;
  }
}

export async function deleteDocument(collectionName: string, id: string) {
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    console.error(`Error deleting document in ${collectionName}/${id}:`, error);
    throw error;
  }
}
