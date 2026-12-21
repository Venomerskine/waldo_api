import bcrypt from "bcrypt"
import prisma from "../lib/prisma.js"
import jwt from "jsonwebtoken";
import { success } from "zod";
// Receive user details and create user. 
export const createUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const hashedPassword = await bcrypt.hash(password, 12)

        

        console.log("email: ", email)
        console.log("hashedPassword: ", hashedPassword)

        const user = await prisma.user.create({
            data: {
                username: email,
                email,
                passwordHash: hashedPassword,
            }
        })

        const token = jwt.sign(
            {sub: user.id},
            process.env.JWT_SECRET,
            { expiresIn: "1d"}
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(201).json({
            message: "Account created successfully",
            user: {
                id: user.id,
                email: user.email,
                username: user.username
            }
        })

    } catch(err) {
        console.error("Error creating user: ", err)

        if(err.code === "P2002") {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        return res.status(500).json({
            message: "Account creation failed"
        })
    }
}

export const loginUser = async (req, res) => {
    try {
        // console.log("Starting loggin in")
        const {email, password} = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        };
        
        // console.log("email: ", email)

        // Find User
        const user = await prisma.user.findUnique({
            where :{email}
        })

        // console.log("Found user: ", user)

        // Verify user exists
        if (!user) return res.status(401).json({
            success: false, 
            message: "Invalid email or password"
        })

        // Verify password
        const passwordMatch = await bcrypt.compare(password, user.passwordHash) 


        if (!passwordMatch) return res.status(401).json({
            success: false, 
            message:"Invalid email or password"
        })


        // Generate JWT
        const token = jwt.sign(
            {sub: user.id},
            process.env.JWT_SECRET,
            { expiresIn: "1d"}
        )

        // Store token in HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        })

        return res.status(200).json({
            success: true,
            message: "Login Successful",
            user: {
                id: user.id,
                email: user.email
            }
        });

        
    } catch(err) {
        console.error("Login error ",err);

        return res.status(500).json({
            success: false,
            message: "An internal server error occured"
        });
    };
};

export const getUserData = async(req, res) => {
   
    try{
        console.log("Getting user data...")

        if (!req.user) {
            return res.status(200).json({
                success: true,
                data: null
            });
        }
        const userId = req.user.id;

        console.log("userId: ", userId)

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            }, 
            select: {
                username: true,
                createdAt: true,

                gamesessions: {
                    where: {
                        status: "COMPLETED"
                    }, 
                    select: {
                        score: true
                    }
                }
            }
        })

        console.log("userData user: ", user)

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const gamesPlayed = user.gamesessions.length;

        const highScore = user.gamesessions.reduce(
            (highest, session) => Math.max(highest, session.score ?? 0), 0
        );

        return res.status(200).json({
            success: true,
            data: {
                username: user.username,
                createdAt: user.createdAt,
                gamesPlayed,
                highScore
            }
        })

    } catch(err) {
        console.error("Error fetching user details",err);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export const getLeaderboard = async (req, res) => {
    try {
        const topTenRanked = await prisma.$queryRaw`
            SELECT
                gs."userId",
                gs.score,
                u.username
            FROM (
                SELECT DISTINCT ON ("userId")
                    "userId",
                    score
                FROM "GameSession"
                WHERE status = 'COMPLETED'
                ORDER BY "userId", score DESC
            ) gs
            JOIN "User" u ON u.id = gs."userId"
            ORDER BY gs.score DESC
            LIMIT 10;
        `;

        res.status(200).json({
            success: true,
            leaderboard: topTenRanked
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Failed to retrieve leaderboard'
        });
    }
};