import { store } from '../store'
import {
  SET_ORDERS,
  ADD_ORDER,
  UPDATE_ORDER,
  REMOVE_ORDER,
} from '../reducers/order.reducer.js'
import { orderService } from '../../services/order'
import { socketService } from '../../services/socket.service.js'

export async function loadOrders() {
  try {
    const orders = await orderService.query()

    store.dispatch(getCmdSetOrders(orders))
  } catch (err) {
    console.log('Cannot load orders', err)
  }
}

export async function addOrder(order) {
  try {
    const savedOrder = await orderService.add(order)
    socketService.setup()
    socketService.emit('new-order', savedOrder)
    store.dispatch(getCmdAddOrder(savedOrder))
    return savedOrder
  } catch (err) {
    console.log('Cannot add order', err)
    throw err
  }
}

export async function updateOrder(order) {
  try {
    const savedOrder = await orderService.update(order)
    store.dispatch(getCmdUpdateOrder(savedOrder))
    return savedOrder
  } catch (err) {
    console.log('Cannot update order', err)
    throw err
  }
}

export async function removeOrder(orderId) {
  try {
    await orderService.remove(orderId)
    store.dispatch(getCmdRemoveOrder(orderId))
  } catch (err) {
    console.log('Cannot remove order', err)
    throw err
  }
}



// Command Creators:
function getCmdSetOrders(orders) {
  return {
    type: SET_ORDERS,
    orders,
  }
}

function getCmdAddOrder(order) {
  return {
    type: ADD_ORDER,
    order,
  }
}

function getCmdUpdateOrder(order) {
  return {
    type: UPDATE_ORDER,
    order,
  }
}

function getCmdRemoveOrder(orderId) {
  return {
    type: REMOVE_ORDER,
    orderId,
  }
}
