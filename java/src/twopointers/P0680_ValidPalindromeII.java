package twopointers;

/**
 * 680. Valid Palindrome II (Easy)
 * https://leetcode.com/problems/valid-palindrome-ii/
 *
 * Given a string s, return true if s can be a palindrome after deleting at most one character from it.
 *
 * Example 1: s = "aba"  -> true
 * Example 2: s = "abca" -> true  (delete 'c' or 'b')
 * Example 3: s = "abc"  -> false
 *
 * Constraints: 1 <= s.length <= 10^5, s consists of lowercase English letters.
 *
 * Pattern: two pointers from both ends; on the first mismatch, branch once.
 */
public class P0680_ValidPalindromeII {

    /** 1. Brute force: try deleting each index (or nothing) and test. Time O(n^2), Space O(n). */
    public static boolean bruteForce(String s) {
        if (isPal(s, 0, s.length() - 1)) return true;
        for (int skip = 0; skip < s.length(); skip++) {
            String t = s.substring(0, skip) + s.substring(skip + 1);
            if (isPal(t, 0, t.length() - 1)) return true;
        }
        return false;
    }

    /**
     * 2. Optimal: two pointers. Time O(n), Space O(1).
     * Walk inwards while characters match. At the first mismatch, one of the two must be the deleted char:
     * check whether s[left+1..right] or s[left..right-1] is a palindrome.
     */
    public static boolean validPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            if (s.charAt(left) != s.charAt(right)) {
                return isPal(s, left + 1, right) || isPal(s, left, right - 1);
            }
            left++;
            right--;
        }
        return true;
    }

    private static boolean isPal(String s, int l, int r) {
        while (l < r) {
            if (s.charAt(l++) != s.charAt(r--)) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        String[] in = {"aba", "abca", "abc", "deeee", "cbbcc", "a", "eccer", "abbca"};
        boolean[] want = {true, true, false, true, true, true, true, true};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + in[i]);
            if (validPalindrome(in[i]) != want[i]) throw new AssertionError("optimal " + in[i]);
        }
        System.out.println("P0680_ValidPalindromeII: all tests passed");
    }
}
