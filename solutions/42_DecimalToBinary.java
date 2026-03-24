import java.util.Stack;

public class Solution {
    public static String toBinary(int n) {
        Stack<String> stack = new Stack<>();
        while (n > 0) {
            stack.push((n % 2) + "");
            n /= 2;
        }
        StringBuilder sb = new StringBuilder();
        while (!stack.isEmpty()) {
            sb.append(stack.pop());
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        System.out.println(toBinary(10));
    }
}
