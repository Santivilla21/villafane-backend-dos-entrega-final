
export class CurrentUserDTO {
    constructor(user) {
        this.id = user._id;
        this.first_name = user.first_name;
        this.last_name = user.last_name;
        this.full_name = `${user.first_name} ${user.last_name}`;
        this.email = user.email;
        this.age = user.age;
        this.role = user.role;
        this.cart = user.cart;
        this.lastConnection = user.lastConnection;
    }
}


export class UserResponseDTO {
    constructor(user) {
        this.id = user._id;
        this.first_name = user.first_name;
        this.last_name = user.last_name;
        this.email = user.email;
        this.role = user.role;
    }
}


export class UserListDTO {
    constructor(user) {
        this.id = user._id;
        this.full_name = `${user.first_name} ${user.last_name}`;
        this.email = user.email;
        this.role = user.role;
        this.lastConnection = user.lastConnection;
        this.createdAt = user.createdAt;
    }
}