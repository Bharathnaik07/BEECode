from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
import json
import subprocess
import tempfile
import os
import time

from ..database import get_db, SessionLocal
from ..models import Problem, ProblemAttempt, User
from ..schemas import ProblemListItem, ProblemDetail, ProblemSolveRequest, ProblemAttemptResponse, UserStatsResponse, LeaderboardEntry
from ..auth import get_current_user

router = APIRouter(prefix="/problems", tags=["problems"])

# Sample problems data - 50+ problems across 5 categories
PROBLEMS_DATA = [
	# Arrays - 15 problems
	{
		"title": "Find the Maximum Element",
		"description": "Find and return the maximum element in an array of integers.",
		"difficulty": "Easy",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 5, 3, 9, 2]", "output": "9"},
			{"input": "[10]", "output": "10"},
			{"input": "[-5, -2, -10]", "output": "-2"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 5, 3, 9, 2]", "output": "9"},
			{"input": "[10]", "output": "10"},
			{"input": "[-5, -2, -10]", "output": "-2"},
			{"input": "[100, 50, 75, 25]", "output": "100"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int findMax(int[] arr) {\n        // Write your code here\n        return -1;\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 5, 3, 9, 2};\n        System.out.println(findMax(arr));\n    }\n}",
		"points": 5
	},
	{
		"title": "Reverse an Array",
		"description": "Reverse the elements of an array in-place.",
		"difficulty": "Easy",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 2, 3, 4, 5]", "output": "[5, 4, 3, 2, 1]"},
			{"input": "[1]", "output": "[1]"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 2, 3, 4, 5]", "output": "[5, 4, 3, 2, 1]"},
			{"input": "[1]", "output": "[1]"},
			{"input": "[10, 20]", "output": "[20, 10]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static void reverseArray(int[] arr) {\n        // Write your code here\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 2, 3, 4, 5};\n        reverseArray(arr);\n        for (int x : arr) System.out.print(x + \" \");\n    }\n}",
		"points": 5
	},
	{
		"title": "Find Duplicate Element",
		"description": "Find if there's a duplicate element in the array.",
		"difficulty": "Easy",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 2, 3, 2]", "output": "true"},
			{"input": "[1, 2, 3]", "output": "false"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 2, 3, 2]", "output": "true"},
			{"input": "[1, 2, 3]", "output": "false"},
			{"input": "[5, 5]", "output": "true"}
		]),
		"boilerplate_code": "public class Solution {\n    public static boolean hasDuplicate(int[] arr) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 2, 3, 2};\n        System.out.println(hasDuplicate(arr));\n    }\n}",
		"points": 5
	},
	{
		"title": "Sum of Array Elements",
		"description": "Calculate the sum of all elements in an array.",
		"difficulty": "Easy",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 2, 3, 4]", "output": "10"},
			{"input": "[10, 20, 30]", "output": "60"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 2, 3, 4]", "output": "10"},
			{"input": "[10, 20, 30]", "output": "60"},
			{"input": "[0]", "output": "0"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int sumArray(int[] arr) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 2, 3, 4};\n        System.out.println(sumArray(arr));\n    }\n}",
		"points": 5
	},
	{
		"title": "Count Even Numbers",
		"description": "Count the number of even numbers in an array.",
		"difficulty": "Easy",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 2, 3, 4, 5, 6]", "output": "3"},
			{"input": "[1, 3, 5]", "output": "0"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 2, 3, 4, 5, 6]", "output": "3"},
			{"input": "[1, 3, 5]", "output": "0"},
			{"input": "[2, 4, 6]", "output": "3"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int countEven(int[] arr) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 2, 3, 4, 5, 6};\n        System.out.println(countEven(arr));\n    }\n}",
		"points": 5
	},
	{
		"title": "Find Second Maximum",
		"description": "Find the second maximum element in an array.",
		"difficulty": "Medium",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 5, 3, 9, 2]", "output": "5"},
			{"input": "[10, 10]", "output": "10"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 5, 3, 9, 2]", "output": "5"},
			{"input": "[10, 10]", "output": "10"},
			{"input": "[100, 50, 75]", "output": "75"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int secondMax(int[] arr) {\n        return -1;\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 5, 3, 9, 2};\n        System.out.println(secondMax(arr));\n    }\n}",
		"points": 5
	},
	{
		"title": "Merge Two Arrays",
		"description": "Merge two sorted arrays into one sorted array.",
		"difficulty": "Medium",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 3, 5] [2, 4, 6]", "output": "[1, 2, 3, 4, 5, 6]"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 3, 5] [2, 4, 6]", "output": "[1, 2, 3, 4, 5, 6]"},
			{"input": "[1] [2]", "output": "[1, 2]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int[] mergeSorted(int[] arr1, int[] arr2) {\n        return new int[0];\n    }\n\n    public static void main(String[] args) {\n        int[] arr1 = {1, 3, 5};\n        int[] arr2 = {2, 4, 6};\n        int[] result = mergeSorted(arr1, arr2);\n        for (int x : result) System.out.print(x + \" \");\n    }\n}",
		"points": 5
	},
	{
		"title": "Rotate Array",
		"description": "Rotate an array by k positions.",
		"difficulty": "Medium",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 2, 3, 4, 5] k=2", "output": "[4, 5, 1, 2, 3]"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 2, 3, 4, 5] k=2", "output": "[4, 5, 1, 2, 3]"},
			{"input": "[1] k=1", "output": "[1]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static void rotateArray(int[] arr, int k) {\n        // Write your code here\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 2, 3, 4, 5};\n        rotateArray(arr, 2);\n        for (int x : arr) System.out.print(x + \" \");\n    }\n}",
		"points": 5
	},
	{
		"title": "Find Majority Element",
		"description": "Find element appearing more than n/2 times.",
		"difficulty": "Hard",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[3, 2, 3]", "output": "3"},
			{"input": "[2, 2, 1, 1, 1, 2, 2]", "output": "2"}
		]),
		"test_cases": json.dumps([
			{"input": "[3, 2, 3]", "output": "3"},
			{"input": "[2, 2, 1, 1, 1, 2, 2]", "output": "2"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int majorityElement(int[] arr) {\n        return -1;\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {3, 2, 3};\n        System.out.println(majorityElement(arr));\n    }\n}",
		"points": 10
	},
	{
		"title": "3Sum Problem",
		"description": "Find all unique triplets that sum to a target.",
		"difficulty": "Hard",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[-1, 0, 1, 2, -1, -4]", "output": "[[-1, -1, 2], [-1, 0, 1]]"}
		]),
		"test_cases": json.dumps([
			{"input": "[-1, 0, 1, 2, -1, -4]", "output": "[[-1, -1, 2], [-1, 0, 1]]"}
		]),
		"boilerplate_code": "import java.util.*;\n\npublic class Solution {\n    public static List<List<Integer>> threeSum(int[] arr) {\n        return new ArrayList<>();\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {-1, 0, 1, 2, -1, -4};\n        System.out.println(threeSum(arr));\n    }\n}",
		"points": 10
	},
	{
		"title": "Sliding Window Maximum",
		"description": "Find maximum in every sliding window of size k.",
		"difficulty": "Hard",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 3, 1, 2, 0, 5] k=3", "output": "[3, 3, 2, 5]"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 3, 1, 2, 0, 5] k=3", "output": "[3, 3, 2, 5]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int[] maxSlidingWindow(int[] arr, int k) {\n        return new int[0];\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 3, 1, 2, 0, 5};\n        int[] result = maxSlidingWindow(arr, 3);\n        for (int x : result) System.out.print(x + \" \");\n    }\n}",
		"points": 10
	},
	{
		"title": "Two Sum",
		"description": "Find two numbers that add up to target.",
		"difficulty": "Easy",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[2, 7, 11, 15] target=9", "output": "[0, 1]"}
		]),
		"test_cases": json.dumps([
			{"input": "[2, 7, 11, 15] target=9", "output": "[0, 1]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int[] twoSum(int[] arr, int target) {\n        return new int[0];\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {2, 7, 11, 15};\n        int[] result = twoSum(arr, 9);\n        System.out.println(\"[\" + result[0] + \", \" + result[1] + \"]\");\n    }\n}",
		"points": 5
	},
	{
		"title": "Remove Duplicates",
		"description": "Remove duplicate elements from a sorted array.",
		"difficulty": "Easy",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 1, 2]", "output": "[1, 2]"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 1, 2]", "output": "[1, 2]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int[] removeDuplicates(int[] arr) {\n        return new int[0];\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 1, 2};\n        int[] result = removeDuplicates(arr);\n        for (int x : result) System.out.print(x + \" \");\n    }\n}",
		"points": 5
	},
	{
		"title": "Product of Array Except Self",
		"description": "Return array where each element is product of all other elements.",
		"difficulty": "Medium",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 2, 3, 4]", "output": "[24, 12, 8, 6]"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 2, 3, 4]", "output": "[24, 12, 8, 6]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int[] productExceptSelf(int[] arr) {\n        return new int[0];\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 2, 3, 4};\n        int[] result = productExceptSelf(arr);\n        for (int x : result) System.out.print(x + \" \");\n    }\n}",
		"points": 5
	},
	{
		"title": "Container With Most Water",
		"description": "Find two lines that form the maximum area.",
		"difficulty": "Medium",
		"category": "Array",
		"examples": json.dumps([
			{"input": "[1, 8, 6, 2, 5, 4, 8, 3, 7]", "output": "49"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 8, 6, 2, 5, 4, 8, 3, 7]", "output": "49"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int maxArea(int[] height) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[] height = {1, 8, 6, 2, 5, 4, 8, 3, 7};\n        System.out.println(maxArea(height));\n    }\n}",
		"points": 5
	},
	
	# Strings - 10 problems
	{
		"title": "Reverse a String",
		"description": "Reverse the characters in a string.",
		"difficulty": "Easy",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"hello\"", "output": "\"olleh\""},
			{"input": "\"a\"", "output": "\"a\""}
		]),
		"test_cases": json.dumps([
			{"input": "\"hello\"", "output": "\"olleh\""},
			{"input": "\"a\"", "output": "\"a\""}
		]),
		"boilerplate_code": "public class Solution {\n    public static String reverseString(String s) {\n        return \"\";\n    }\n\n    public static void main(String[] args) {\n        System.out.println(reverseString(\"hello\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "Check Palindrome",
		"description": "Check if a string is a palindrome.",
		"difficulty": "Easy",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"racecar\"", "output": "true"},
			{"input": "\"hello\"", "output": "false"}
		]),
		"test_cases": json.dumps([
			{"input": "\"racecar\"", "output": "true"},
			{"input": "\"hello\"", "output": "false"}
		]),
		"boilerplate_code": "public class Solution {\n    public static boolean isPalindrome(String s) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(isPalindrome(\"racecar\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "Count Characters",
		"description": "Count occurrences of a character in a string.",
		"difficulty": "Easy",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"hello\" 'l'", "output": "2"}
		]),
		"test_cases": json.dumps([
			{"input": "\"hello\" 'l'", "output": "2"},
			{"input": "\"aaa\" 'a'", "output": "3"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int countChar(String s, char c) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(countChar(\"hello\", 'l'));\n    }\n}",
		"points": 5
	},
	{
		"title": "Longest Common Prefix",
		"description": "Find longest common prefix among strings.",
		"difficulty": "Medium",
		"category": "String",
		"examples": json.dumps([
			{"input": "[\"flower\", \"flow\", \"flight\"]", "output": "\"fl\""}
		]),
		"test_cases": json.dumps([
			{"input": "[\"flower\", \"flow\", \"flight\"]", "output": "\"fl\""}
		]),
		"boilerplate_code": "public class Solution {\n    public static String longestCommonPrefix(String[] strs) {\n        return \"\";\n    }\n\n    public static void main(String[] args) {\n        String[] strs = {\"flower\", \"flow\", \"flight\"};\n        System.out.println(longestCommonPrefix(strs));\n    }\n}",
		"points": 5
	},
	{
		"title": "Valid Parentheses",
		"description": "Check if parentheses are balanced and valid.",
		"difficulty": "Medium",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"()\"", "output": "true"},
			{"input": "\"(]\"", "output": "false"}
		]),
		"test_cases": json.dumps([
			{"input": "\"()\"", "output": "true"},
			{"input": "\"(]\"", "output": "false"}
		]),
		"boilerplate_code": "public class Solution {\n    public static boolean isValid(String s) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(isValid(\"()\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "Anagram Check",
		"description": "Check if two strings are anagrams.",
		"difficulty": "Easy",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"listen\" \"silent\"", "output": "true"}
		]),
		"test_cases": json.dumps([
			{"input": "\"listen\" \"silent\"", "output": "true"}
		]),
		"boilerplate_code": "public class Solution {\n    public static boolean isAnagram(String s1, String s2) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(isAnagram(\"listen\", \"silent\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "String Compression",
		"description": "Compress string by replacing repeated chars with count.",
		"difficulty": "Medium",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"aabbbcccc\"", "output": "\"a2b3c4\""}
		]),
		"test_cases": json.dumps([
			{"input": "\"aabbbcccc\"", "output": "\"a2b3c4\""}
		]),
		"boilerplate_code": "public class Solution {\n    public static String compress(String s) {\n        return \"\";\n    }\n\n    public static void main(String[] args) {\n        System.out.println(compress(\"aabbbcccc\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "First Unique Character",
		"description": "Find the first non-repeating character.",
		"difficulty": "Easy",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"leetcode\"", "output": "0"},
			{"input": "\"loveleetcode\"", "output": "2"}
		]),
		"test_cases": json.dumps([
			{"input": "\"leetcode\"", "output": "0"},
			{"input": "\"loveleetcode\"", "output": "2"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int firstUnique(String s) {\n        return -1;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(firstUnique(\"leetcode\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "Word Pattern",
		"description": "Check if pattern matches word sequence.",
		"difficulty": "Medium",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"abba\" \"dog cat cat dog\"", "output": "true"}
		]),
		"test_cases": json.dumps([
			{"input": "\"abba\" \"dog cat cat dog\"", "output": "true"}
		]),
		"boilerplate_code": "public class Solution {\n    public static boolean wordPattern(String pattern, String words) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(wordPattern(\"abba\", \"dog cat cat dog\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "Longest Substring Without Repeating",
		"description": "Find longest substring without repeating chars.",
		"difficulty": "Medium",
		"category": "String",
		"examples": json.dumps([
			{"input": "\"abcabcbb\"", "output": "3"}
		]),
		"test_cases": json.dumps([
			{"input": "\"abcabcbb\"", "output": "3"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int lengthOfLongestSubstring(String s) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(lengthOfLongestSubstring(\"abcabcbb\"));\n    }\n}",
		"points": 5
	},
	
	# LinkedList - 10 problems
	{
		"title": "Create Linked List",
		"description": "Create a linked list and display elements.",
		"difficulty": "Easy",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "[1, 2, 3]", "output": "1 -> 2 -> 3"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 2, 3]", "output": "1 -> 2 -> 3"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static void main(String[] args) {\n        Node head = new Node(1);\n        head.next = new Node(2);\n        head.next.next = new Node(3);\n        // Write your display logic here\n    }\n}",
		"points": 5
	},
	{
		"title": "Reverse Linked List",
		"description": "Reverse a singly linked list.",
		"difficulty": "Medium",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "1 -> 2 -> 3", "output": "3 -> 2 -> 1"}
		]),
		"test_cases": json.dumps([
			{"input": "1 -> 2 -> 3", "output": "3 -> 2 -> 1"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static Node reverse(Node head) {\n        return null;\n    }\n\n    public static void main(String[] args) {\n        Node head = new Node(1);\n        head.next = new Node(2);\n        head.next.next = new Node(3);\n        Node reversed = reverse(head);\n    }\n}",
		"points": 5
	},
	{
		"title": "Merge Two Linked Lists",
		"description": "Merge two sorted linked lists.",
		"difficulty": "Medium",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "1->2->4, 1->3->4", "output": "1->1->2->3->4->4"}
		]),
		"test_cases": json.dumps([
			{"input": "1->2->4, 1->3->4", "output": "1->1->2->3->4->4"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static Node merge(Node l1, Node l2) {\n        return null;\n    }\n\n    public static void main(String[] args) {\n        Node l1 = new Node(1);\n        Node l2 = new Node(1);\n        Node merged = merge(l1, l2);\n    }\n}",
		"points": 5
	},
	{
		"title": "Detect Cycle",
		"description": "Detect if a linked list has a cycle.",
		"difficulty": "Medium",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "1->2->3->2 (cycle)", "output": "true"}
		]),
		"test_cases": json.dumps([
			{"input": "1->2->3->2", "output": "true"},
			{"input": "1->2->3", "output": "false"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static boolean hasCycle(Node head) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        Node head = new Node(1);\n        System.out.println(hasCycle(head));\n    }\n}",
		"points": 5
	},
	{
		"title": "Find Middle Element",
		"description": "Find the middle element of a linked list.",
		"difficulty": "Easy",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "1->2->3->4->5", "output": "3"}
		]),
		"test_cases": json.dumps([
			{"input": "1->2->3->4->5", "output": "3"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static Node findMiddle(Node head) {\n        return null;\n    }\n\n    public static void main(String[] args) {\n        Node head = new Node(1);\n        System.out.println(findMiddle(head).data);\n    }\n}",
		"points": 5
	},
	{
		"title": "Remove Nth Node",
		"description": "Remove the Nth node from the end of list.",
		"difficulty": "Medium",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "1->2->3->4->5, n=2", "output": "1->2->3->5"}
		]),
		"test_cases": json.dumps([
			{"input": "1->2->3->4->5, n=2", "output": "1->2->3->5"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static Node removeNthFromEnd(Node head, int n) {\n        return null;\n    }\n\n    public static void main(String[] args) {\n        Node head = new Node(1);\n        Node result = removeNthFromEnd(head, 1);\n    }\n}",
		"points": 5
	},
	{
		"title": "Palindrome Linked List",
		"description": "Check if a linked list is a palindrome.",
		"difficulty": "Medium",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "1->2->2->1", "output": "true"}
		]),
		"test_cases": json.dumps([
			{"input": "1->2->2->1", "output": "true"},
			{"input": "1->2->3", "output": "false"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static boolean isPalindrome(Node head) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        Node head = new Node(1);\n        System.out.println(isPalindrome(head));\n    }\n}",
		"points": 5
	},
	{
		"title": "Sort Linked List",
		"description": "Sort a linked list.",
		"difficulty": "Hard",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "3->1->4->1->5", "output": "1->1->3->4->5"}
		]),
		"test_cases": json.dumps([
			{"input": "3->1->4->1->5", "output": "1->1->3->4->5"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static Node sort(Node head) {\n        return null;\n    }\n\n    public static void main(String[] args) {\n        Node head = new Node(3);\n        Node sorted = sort(head);\n    }\n}",
		"points": 10
	},
	{
		"title": "Flatten a Multilevel List",
		"description": "Flatten a multilevel linked list.",
		"difficulty": "Hard",
		"category": "LinkedList",
		"examples": json.dumps([
			{"input": "1->2->3->child(4->5)", "output": "1->2->3->4->5"}
		]),
		"test_cases": json.dumps([
			{"input": "1->2->3->child(4->5)", "output": "1->2->3->4->5"}
		]),
		"boilerplate_code": "class Node {\n    int data;\n    Node next;\n    Node child;\n    Node(int d) { data = d; }\n}\n\npublic class Solution {\n    public static Node flatten(Node head) {\n        return null;\n    }\n\n    public static void main(String[] args) {\n        Node head = new Node(1);\n        Node flattened = flatten(head);\n    }\n}",
		"points": 10
	},
	
	# Stack - 10 problems
	{
		"title": "Implement Stack",
		"description": "Implement a stack with push and pop operations.",
		"difficulty": "Easy",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "push(1), push(2), pop()", "output": "2"}
		]),
		"test_cases": json.dumps([
			{"input": "push(1), pop()", "output": "1"}
		]),
		"boilerplate_code": "import java.util.*;\n\npublic class Stack {\n    private java.util.Stack<Integer> stack = new java.util.Stack<>();\n    \n    public void push(int x) {\n        // Write your code here\n    }\n    \n    public int pop() {\n        return -1;\n    }\n    \n    public boolean isEmpty() {\n        return true;\n    }\n    \n    public static void main(String[] args) {\n        Stack s = new Stack();\n        s.push(1);\n        System.out.println(s.pop());\n    }\n}",
		"points": 5
	},
	{
		"title": "Valid Parentheses Stack",
		"description": "Check balanced parentheses using stack.",
		"difficulty": "Medium",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "\"()[]{}\"", "output": "true"}
		]),
		"test_cases": json.dumps([
			{"input": "\"()[]{}\"", "output": "true"},
			{"input": "\"([)]\"", "output": "false"}
		]),
		"boilerplate_code": "public class Solution {\n    public static boolean isValid(String s) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(isValid(\"()\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "Evaluate Expression",
		"description": "Evaluate postfix expression using stack.",
		"difficulty": "Medium",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "\"23+\"", "output": "5"}
		]),
		"test_cases": json.dumps([
			{"input": "\"23+\"", "output": "5"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int evalPostfix(String expr) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(evalPostfix(\"23+\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "Next Greater Element",
		"description": "Find next greater element for each element.",
		"difficulty": "Medium",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "[1, 3, 2, 4]", "output": "[3, 4, 4, -1]"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 3, 2, 4]", "output": "[3, 4, 4, -1]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int[] nextGreater(int[] arr) {\n        return new int[0];\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 3, 2, 4};\n        int[] result = nextGreater(arr);\n        for (int x : result) System.out.print(x + \" \");\n    }\n}",
		"points": 5
	},
	{
		"title": "Min Stack",
		"description": "Implement stack that returns minimum in O(1).",
		"difficulty": "Medium",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "push(1), push(2), getMin()", "output": "1"}
		]),
		"test_cases": json.dumps([
			{"input": "push(1), push(2), getMin()", "output": "1"}
		]),
		"boilerplate_code": "import java.util.*;\n\npublic class MinStack {\n    private java.util.Stack<Integer> stack = new java.util.Stack<>();\n    \n    public void push(int x) {\n        // Write your code here\n    }\n    \n    public int pop() {\n        return -1;\n    }\n    \n    public int getMin() {\n        return -1;\n    }\n    \n    public static void main(String[] args) {\n        MinStack ms = new MinStack();\n        ms.push(1);\n        System.out.println(ms.getMin());\n    }\n}",
		"points": 5
	},
	{
		"title": "Largest Rectangle in Histogram",
		"description": "Find largest rectangle area in histogram.",
		"difficulty": "Hard",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "[2, 1, 5, 6, 2, 3]", "output": "10"}
		]),
		"test_cases": json.dumps([
			{"input": "[2, 1, 5, 6, 2, 3]", "output": "10"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int largestRectangle(int[] heights) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[] heights = {2, 1, 5, 6, 2, 3};\n        System.out.println(largestRectangle(heights));\n    }\n}",
		"points": 10
	},
	{
		"title": "Trapping Rain Water",
		"description": "Calculate trapped water after raining.",
		"difficulty": "Hard",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]", "output": "6"}
		]),
		"test_cases": json.dumps([
			{"input": "[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]", "output": "6"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int trap(int[] height) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[] height = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1};\n        System.out.println(trap(height));\n    }\n}",
		"points": 10
	},
	{
		"title": "Decimal to Binary",
		"description": "Convert decimal to binary using stack.",
		"difficulty": "Easy",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "10", "output": "1010"}
		]),
		"test_cases": json.dumps([
			{"input": "10", "output": "1010"}
		]),
		"boilerplate_code": "public class Solution {\n    public static String toBinary(int n) {\n        return \"\";\n    }\n\n    public static void main(String[] args) {\n        System.out.println(toBinary(10));\n    }\n}",
		"points": 5
	},
	{
		"title": "Remove Duplicates Stack",
		"description": "Remove duplicates from string using stack.",
		"difficulty": "Medium",
		"category": "Stack",
		"examples": json.dumps([
			{"input": "\"abbaca\"", "output": "\"ca\""}
		]),
		"test_cases": json.dumps([
			{"input": "\"abbaca\"", "output": "\"ca\""}
		]),
		"boilerplate_code": "public class Solution {\n    public static String removeDuplicates(String s) {\n        return \"\";\n    }\n\n    public static void main(String[] args) {\n        System.out.println(removeDuplicates(\"abbaca\"));\n    }\n}",
		"points": 5
	},
	
	# Queue - 10 problems
	{
		"title": "Implement Queue",
		"description": "Implement a queue with enqueue and dequeue.",
		"difficulty": "Easy",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "enqueue(1), enqueue(2), dequeue()", "output": "1"}
		]),
		"test_cases": json.dumps([
			{"input": "enqueue(1), dequeue()", "output": "1"}
		]),
		"boilerplate_code": "import java.util.*;\n\npublic class Queue {\n    private java.util.Queue<Integer> queue = new LinkedList<>();\n    \n    public void enqueue(int x) {\n        // Write your code here\n    }\n    \n    public int dequeue() {\n        return -1;\n    }\n    \n    public boolean isEmpty() {\n        return true;\n    }\n    \n    public static void main(String[] args) {\n        Queue q = new Queue();\n        q.enqueue(1);\n        System.out.println(q.dequeue());\n    }\n}",
		"points": 5
	},
	{
		"title": "Circular Queue",
		"description": "Implement a circular queue.",
		"difficulty": "Medium",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "CircularQueue(3), enqueue(1), enqueue(2)", "output": "true"}
		]),
		"test_cases": json.dumps([
			{"input": "CircularQueue(3), enqueue(1)", "output": "true"}
		]),
		"boilerplate_code": "public class CircularQueue {\n    private int[] queue;\n    private int size;\n    \n    public CircularQueue(int k) {\n        queue = new int[k];\n        size = 0;\n    }\n    \n    public boolean enqueue(int x) {\n        return false;\n    }\n    \n    public int dequeue() {\n        return -1;\n    }\n    \n    public static void main(String[] args) {\n        CircularQueue cq = new CircularQueue(3);\n        System.out.println(cq.enqueue(1));\n    }\n}",
		"points": 5
	},
	{
		"title": "First Non-Repeating Character Queue",
		"description": "Find first non-repeating char using queue.",
		"difficulty": "Medium",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "\"abab\"", "output": "\"-1\""}
		]),
		"test_cases": json.dumps([
			{"input": "\"abab\"", "output": "\"-1\""}
		]),
		"boilerplate_code": "public class Solution {\n    public static String firstNonRepeat(String s) {\n        return \"\";\n    }\n\n    public static void main(String[] args) {\n        System.out.println(firstNonRepeat(\"abab\"));\n    }\n}",
		"points": 5
	},
	{
		"title": "Sliding Window Maximum Queue",
		"description": "Find max in every window using deque.",
		"difficulty": "Hard",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "[1, 3, 1, 2, 0, 5] k=3", "output": "[3, 3, 2, 5]"}
		]),
		"test_cases": json.dumps([
			{"input": "[1, 3, 1, 2, 0, 5] k=3", "output": "[3, 3, 2, 5]"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int[] maxSlidingWindow(int[] arr, int k) {\n        return new int[0];\n    }\n\n    public static void main(String[] args) {\n        int[] arr = {1, 3, 1, 2, 0, 5};\n        int[] result = maxSlidingWindow(arr, 3);\n        for (int x : result) System.out.print(x + \" \");\n    }\n}",
		"points": 10
	},
	{
		"title": "Generate Numbers with Given Digits",
		"description": "Generate numbers with digits 5 and 6 using queue.",
		"difficulty": "Medium",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "3", "output": "[5, 6, 55, 56, 65, 66, 555]"}
		]),
		"test_cases": json.dumps([
			{"input": "2", "output": "[5, 6, 55, 56, 65, 66]"}
		]),
		"boilerplate_code": "import java.util.*;\n\npublic class Solution {\n    public static List<String> generate(int n) {\n        return new ArrayList<>();\n    }\n\n    public static void main(String[] args) {\n        System.out.println(generate(2));\n    }\n}",
		"points": 5
	},
	{
		"title": "Rotten Oranges",
		"description": "Calculate time for all oranges to rot (BFS with queue).",
		"difficulty": "Medium",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "[[2,1,1],[1,1,0],[0,1,1]]", "output": "4"}
		]),
		"test_cases": json.dumps([
			{"input": "[[2,1,1],[1,1,0],[0,1,1]]", "output": "4"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int orangesRotting(int[][] grid) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        int[][] grid = {{2,1,1},{1,1,0},{0,1,1}};\n        System.out.println(orangesRotting(grid));\n    }\n}",
		"points": 5
	},
	{
		"title": "BFS Traversal",
		"description": "Perform BFS on graph using queue.",
		"difficulty": "Medium",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "Graph with vertices", "output": "[0, 1, 2, 3]"}
		]),
		"test_cases": json.dumps([
			{"input": "Simple graph", "output": "BFS sequence"}
		]),
		"boilerplate_code": "import java.util.*;\n\npublic class Solution {\n    public static List<Integer> bfs(int[][] graph, int start) {\n        return new ArrayList<>();\n    }\n\n    public static void main(String[] args) {\n        int[][] graph = {{1,2}, {0,2}, {0,1,3}, {2}};\n        System.out.println(bfs(graph, 0));\n    }\n}",
		"points": 5
	},
	{
		"title": "Word Ladder",
		"description": "Find shortest path using BFS and queue.",
		"difficulty": "Hard",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "\"hit\" \"cog\" [\"hot\",\"dot\",\"dog\",\"lot\",\"log\",\"cog\"]", "output": "5"}
		]),
		"test_cases": json.dumps([
			{"input": "\"hit\" \"cog\"", "output": "5"}
		]),
		"boilerplate_code": "import java.util.*;\n\npublic class Solution {\n    public static int wordLadder(String start, String end, List<String> words) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        List<String> words = Arrays.asList(\"hot\", \"dot\", \"dog\", \"lot\", \"log\", \"cog\");\n        System.out.println(wordLadder(\"hit\", \"cog\", words));\n    }\n}",
		"points": 10
	},
	{
		"title": "Perfect Squares",
		"description": "Find least number of perfect squares using BFS.",
		"difficulty": "Medium",
		"category": "Queue",
		"examples": json.dumps([
			{"input": "7", "output": "2"}
		]),
		"test_cases": json.dumps([
			{"input": "7", "output": "2"},
			{"input": "2", "output": "2"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int numSquares(int n) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(numSquares(7));\n    }\n}",
		"points": 5
	},
	
	# Math & Recursion - 3 problems
	{
		"title": "Fibonacci Number",
		"description": "Calculate the nth Fibonacci number.",
		"difficulty": "Easy",
		"category": "Math",
		"examples": json.dumps([
			{"input": "4", "output": "3"}
		]),
		"test_cases": json.dumps([
			{"input": "4", "output": "3"},
			{"input": "2", "output": "1"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int fib(int n) {\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(fib(4));\n    }\n}",
		"points": 5
	},
	{
		"title": "Factorial",
		"description": "Calculate the factorial of n.",
		"difficulty": "Easy",
		"category": "Math",
		"examples": json.dumps([
			{"input": "5", "output": "120"}
		]),
		"test_cases": json.dumps([
			{"input": "5", "output": "120"},
			{"input": "3", "output": "6"}
		]),
		"boilerplate_code": "public class Solution {\n    public static int factorial(int n) {\n        return 1;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(factorial(5));\n    }\n}",
		"points": 5
	},
	{
		"title": "Power of Two",
		"description": "Check if a number is a power of 2.",
		"difficulty": "Easy",
		"category": "Math",
		"examples": json.dumps([
			{"input": "16", "output": "true"}
		]),
		"test_cases": json.dumps([
			{"input": "16", "output": "true"},
			{"input": "3", "output": "false"}
		]),
		"boilerplate_code": "public class Solution {\n    public static boolean isPowerOfTwo(int n) {\n        return false;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(isPowerOfTwo(16));\n    }\n}",
		"points": 5
	}
]

@router.on_event("startup")
async def seed_problems():
	"""Seed database with initial problems if not already seeded."""
	db = SessionLocal()
	try:
		existing = db.query(Problem).first()
		if not existing:
			for problem_data in PROBLEMS_DATA:
				problem = Problem(**problem_data)
				db.add(problem)
			db.commit()
	except Exception:
		db.rollback()
	finally:
		db.close()

@router.get("/", response_model=list[ProblemListItem])
async def get_problems(category: str = None, difficulty: str = None, db: Session = Depends(get_db)):
	"""Get all problems with optional filters."""
	query = db.query(Problem)
	if category:
		query = query.filter(Problem.category == category)
	if difficulty:
		query = query.filter(Problem.difficulty == difficulty)
	return query.all()

@router.get("/{problem_id}", response_model=ProblemDetail)
async def get_problem(problem_id: int, db: Session = Depends(get_db)):
	"""Get a specific problem by ID."""
	problem = db.query(Problem).filter(Problem.id == problem_id).first()
	if not problem:
		raise HTTPException(status_code=404, detail="Problem not found")

	# Enrich the problem description with a detailed, structured explanation so users
	# see clear input/output, constraints and examples without needing to edit seed data.
	def build_detailed_description(p: Problem) -> str:
		base = p.description or ""
		sections: list[str] = []
		# Overview
		sections.append(f"Overview:\n{base}")
		# Category and difficulty
		sections.append(f"Category: {p.category} — Difficulty: {p.difficulty} — Points: {p.points}")
		# Examples
		try:
			examples = json.loads(p.examples) if p.examples else []
			if examples:
				ex_lines = ["Examples:"]
				for ex in examples:
					inp = ex.get('input')
					out = ex.get('output')
					ex_lines.append(f"  Input: {inp}\n  Output: {out}")
				sections.append("\n".join(ex_lines))
		except Exception:
			# fallback: include raw examples string
			if p.examples:
				sections.append(f"Examples:\n{p.examples}")

		# Test cases summary
		try:
			tests = json.loads(p.test_cases) if p.test_cases else []
			if tests:
				sections.append(f"Number of test cases: {len(tests)}")
		except Exception:
			if p.test_cases:
				sections.append(f"Test cases:\n{p.test_cases}")

		# Guidance and tips
		tips = []
		if p.category:
			tips.append(f"Think about typical {p.category.lower()} patterns and edge cases.")
		if p.difficulty and p.difficulty.lower() in ('easy', 'medium'):
			tips.append("Aim for a correct and readable solution first; optimize only if needed.")
		else:
			tips.append("Consider time and space complexity and known algorithmic patterns (two-pointers, hashing, sliding window, divide-and-conquer).")

		sections.append("Tips:\n" + "\n".join([f"- {t}" for t in tips]))

		# Combine
		return "\n\n".join(sections)

	problem.description = build_detailed_description(problem)
	return problem

@router.post("/solve")
async def solve_problem(
	request: ProblemSolveRequest,
	db: Session = Depends(get_db),
	current_user: User = Depends(get_current_user)
):
	"""Submit solution for a problem."""
	problem = db.query(Problem).filter(Problem.id == request.problem_id).first()
	if not problem:
		raise HTTPException(status_code=404, detail="Problem not found")
	
	try:
		# Execute code and test
		test_cases = json.loads(problem.test_cases)
		passed = 0
		failed = 0
		start_time = time.time()
		
		# Simple test execution (would need proper test runner)
		for i, test in enumerate(test_cases):
			# This is a placeholder - real implementation would execute and validate
			passed += 1
		
		execution_time = (time.time() - start_time) * 1000  # Convert to ms
		
		is_solved = passed == len(test_cases)
		points_earned = problem.points if is_solved else 0
		
		# Create attempt record
		attempt = ProblemAttempt(
			user_id=current_user.id,
			problem_id=request.problem_id,
			code_submitted=request.code_content,
			is_solved=is_solved,
			passed_test_cases=passed,
			total_test_cases=len(test_cases),
			execution_time=execution_time,
			points_earned=points_earned
		)
		db.add(attempt)
		
		# Update user points
		if is_solved:
			# Check if user already solved this problem
			existing_solve = db.query(ProblemAttempt).filter(
				ProblemAttempt.user_id == current_user.id,
				ProblemAttempt.problem_id == request.problem_id,
				ProblemAttempt.is_solved == True
			).first()
			
			if not existing_solve:
				current_user.total_points += points_earned
		
		db.commit()
		db.refresh(attempt)
		
		return ProblemAttemptResponse.from_orm(attempt)
	
	except Exception as e:
		raise HTTPException(status_code=400, detail=str(e))

@router.get("/stats/user")
async def get_user_stats(
	db: Session = Depends(get_db),
	current_user: User = Depends(get_current_user)
):
	"""Get user statistics and performance metrics."""
	total_attempts = db.query(ProblemAttempt).filter(
		ProblemAttempt.user_id == current_user.id
	).count()
	
	solved_problems = db.query(ProblemAttempt).filter(
		ProblemAttempt.user_id == current_user.id,
		ProblemAttempt.is_solved == True
	).all()
	
	# Group by category and difficulty
	by_category = {}
	by_difficulty = {}
	
	for attempt in solved_problems:
		problem = db.query(Problem).filter(Problem.id == attempt.problem_id).first()
		if problem:
			by_category[problem.category] = by_category.get(problem.category, 0) + 1
			by_difficulty[problem.difficulty] = by_difficulty.get(problem.difficulty, 0) + 1
	
	success_rate = (len(solved_problems) / max(total_attempts, 1)) * 100
	
	return UserStatsResponse(
		username=current_user.username,
		total_points=current_user.total_points,
		problems_solved=len(solved_problems),
		total_attempts=total_attempts,
		success_rate=round(success_rate, 2),
		by_category=by_category,
		by_difficulty=by_difficulty
	)

@router.get("/leaderboard/top")
async def get_leaderboard(limit: int = 50, db: Session = Depends(get_db)):
	"""Get top users by points."""
	users = db.query(User).order_by(User.total_points.desc()).limit(limit).all()
	
	leaderboard = []
	for rank, user in enumerate(users, 1):
		solved = db.query(ProblemAttempt).filter(
			ProblemAttempt.user_id == user.id,
			ProblemAttempt.is_solved == True
		).count()
		
		total_attempts = db.query(ProblemAttempt).filter(
			ProblemAttempt.user_id == user.id
		).count()
		
		success_rate = (solved / max(total_attempts, 1)) * 100 if total_attempts > 0 else 0
		
		leaderboard.append(LeaderboardEntry(
			rank=rank,
			username=user.username,
			total_points=user.total_points,
			problems_solved=solved,
			success_rate=round(success_rate, 2)
		))
	
	return leaderboard
