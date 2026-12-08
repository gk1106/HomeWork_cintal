import {type Order} from "../types/Order";

const Api_URl = import.meta.env.VITE_API_URL;

export async function getOrders(
    signal?:AbortSignal

): Promise<Order[]>{

    const response=await fetch (`${Api_URl}/orders`,{signal});

    if(!response.ok){

        throw new Error("Failed to fetch orders");
    }
    return response.json();
    
}