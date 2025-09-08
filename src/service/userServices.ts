import { db } from "../db/db.js";
import type { CreateUserBody } from "../types/types.js";
import { validatePhoneNumber } from "../../utils/validators.js";
import {ValidationError,NotFoundError,DatabaseError} from "../../utils/errors.js";
import { hashPassword, generateJWT, comparePassword } from "../../utils/encrypt.js";
import type { LoginUserBody } from "../types/types.js";

// ------------ Auth Services --------

// Signup User

export const signUpUser = async ({ body }: { body: CreateUserBody }) => {
  try {
    if (!body.username) {
      throw new ValidationError("Username is required");
    }
    if (!body.email) {
      throw new ValidationError("Email is required");
      
    }
    if (!body.password) {
      throw new ValidationError("Password is required");
    }
    if (body.password.length < 8) {
      throw new ValidationError("Password must be at least 8 characters");
    }
    if (!body.phone || !validatePhoneNumber(body.phone)) {
      throw new ValidationError("Invalid phone number format");
    }
    

    const [existingemail, existingUsername] = await Promise.all([
      db.user.findUnique({ where: { email: body.email } }),
      db.user.findUnique({ where: { username: body.username } })
    ]);
    
    if (existingUsername) {
      throw new ValidationError("Username already exists");
    }
    if (existingemail) {
      throw new ValidationError("Email already exists");
    }

    let pwd = await hashPassword(body.password);
    let response = await db.user.create({
      data: {
        username: body.username,
        email: body.email,
        password: pwd,
        phone: body.phone,
        address: body.address,
      },
    });
    return {
      status: "success",
      message: "User created successfully",
      data: response,
    };
  } catch (error) {
    throw error;
  }
};



// Login User
export const logInUser = async ({ body }: { body: LoginUserBody }) => {
  if (!body.username && !body.email) {
    throw new ValidationError("Username or email is required");
  }
  if (!body.password) {
    throw new ValidationError("Password is required");
  }
  // Find user by username or email
  let response = await db.user.findFirst({
    where: {
      OR: [
        { username: body.username as string },
        { email: body.email as string }
      ]
    }
  });

  if (!response) {
    throw new NotFoundError("User not found");
  }
  let isPasswordCorrect = await comparePassword(body.password, response.password);
  if (!isPasswordCorrect) {
    throw new ValidationError("Invalid password");
  }
  
  const token = await generateJWT({ username: response.username, email: response.email });
  
  return {
    status: "success",
    message: "User logged in successfully",
    token: token,
    data: response,
  };
}



// ------------ User Services --------


export const getAllUsers = async () => {
  try {
    let response = await db.user.findMany();
    if (!response) {
      throw new NotFoundError("Users not found");
    }
    return {
      status: "success",
      data: response,
    };
  } catch (error) {
    throw error;
  }
};

export const getUserById = async ({ params }: { params: { id: string } }) => {
  try {
    let response = await db.user.findUnique({
      where: {
        id: parseInt(params.id),
      },
    });
    if (!response) {
      throw new NotFoundError("User not found");
    }
    return {
      status: "success",
      data: response,
    };
  } catch (error) {
    throw error;
  }
};

export const updateUserById = async ({
  params,
  body,
}: {
  params: { id: string };
  body: CreateUserBody;
}) => {
  try {
    if (!params.id) {
      throw new ValidationError("ID is required");
    }
    let response = await db.user.update({
      where: {
        id: parseInt(params.id),
      },
      data: {
        username: body.username,
        email: body.email,
        password: body.password,
        phone: body.phone,
        address: body.address,
        updatedAt: new Date(),
      },
    });
    return {
      status: "success",
      message: "User updated successfully",
      data: response,
    };
  } catch (error) {
    throw error;
  }
};

export const deleteUserById = async ({
  params,
}: {
  params: { id: string };
}) => {
  try {
    if (!params.id) {
      throw new ValidationError("ID is required");
    }
    let response = await db.user.delete({
      where: {
        id: parseInt(params.id),
      },
    });
    return {
      status: "success",
      message: "User deleted successfully",
      data: response,
    };
  } catch (error) {
    throw error;
  }
};
