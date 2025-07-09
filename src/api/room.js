import request from '@/utils/request'

// 获取房间列表
export function getRoomList(params) {
    return request({
        url: '/rooms',
        method: 'get',
        params
    })
}

// 添加房间
export function addRoom(data) {
    return request({
        url: '/room/add',
        method: 'post',
        data
    })
}

// 更新房间状态
export function updateRoomStatus(id, status) {
    return request({
        url: `/room/${id}/status`,
        method: 'put',
        data: { status }
    })
}

// 编辑房间信息
export function editRoom(id, data) {
    return request({
        url: `/room/${id}`,
        method: 'put',
        data
    })
}

// 根据房间号查询房间
export function getRoomByNumber(roomNumber) {
    return request({
        url: `/rooms/number/${roomNumber}`,
        method: 'get'
    })
}

// 根据楼层获取房间列表
export function getRoomsByFloor(floor) {
    return request({
        url: `/rooms/floor/${floor}`,
        method: 'get'
    })
}

// 获取楼层列表
export function getFloorList() {
    return request({
        url: '/rooms/floors',
        method: 'get'
    })
}

// 更新房间入住人数
export function updateRoomOccupancy(id, occupancy) {
    return request({
        url: `/rooms/${id}/occupancy`,
        method: 'put',
        params: { occupancy }
    })
}

// 检查房间是否可入住
export function checkRoomAvailability(id) {
    return request({
        url: `/rooms/${id}/check-availability`,
        method: 'get'
    })
} 